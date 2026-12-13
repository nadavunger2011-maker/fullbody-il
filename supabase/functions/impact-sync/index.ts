import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import {
  collectActions,
  impactActionParams,
  impactErrorDetail,
  parseDailyReport,
  parseSubIdClickReport,
  selectPerformanceReports,
  summarizeActions,
  type ActionWindow,
  type ImpactActionRow,
} from "./policy.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function isAuthorized(req: Request, service: SupabaseClient): Promise<boolean> {
  const authorization = req.headers.get("Authorization") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (serviceKey && authorization === `Bearer ${serviceKey}`) return true;
  if (!authenticateCronRequest(req)) return true;

  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return false;
  const backendUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
  const userClient = createClient(backendUrl, anonKey, { global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: claims, error } = await userClient.auth.getClaims(token);
  const userId = claims?.claims?.sub;
  if (error || !userId) return false;
  const { data: admin, error: roleError } = await userClient.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (roleError) return false;
  return admin === true || (await service.rpc("has_role", { _user_id: userId, _role: "admin" })).data === true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const backendUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!backendUrl || !serviceKey) return json({ error: "Server configuration missing" }, 500);
  const service = createClient(backendUrl, serviceKey);
  if (!(await isAuthorized(req, service))) return json({ error: "Unauthorized" }, 401);

  const accountSid = Deno.env.get("IMPACT_ACCOUNT_SID")?.trim();
  const authToken = Deno.env.get("IMPACT_AUTH_TOKEN")?.trim();
  if (!accountSid || !authToken) return json({ error: "Impact credentials not configured" }, 503);

  let body: { days?: unknown } = {};
  try {
    const raw = await req.text();
    body = raw ? JSON.parse(raw) : {};
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  const days = body.days === undefined ? 45 : Number(body.days);
  if (!Number.isInteger(days) || days < 1 || days > 120) return json({ error: "days must be an integer from 1 to 120" }, 400);

  const basic = btoa(`${accountSid}:${authToken}`);
  const impactGet = async (path: string, params: Record<string, string> = {}, attempt = 0): Promise<any> => {
    const url = new URL(`https://api.impact.com/Mediapartners/${encodeURIComponent(accountSid)}/${path.replace(/^\//, "")}`);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    const response = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Basic ${basic}`, Accept: "application/json" },
    });
    const text = await response.text();
    if (!response.ok) {
      if ((response.status === 429 || response.status === 503) && attempt < 1) {
        const retryAfter = Math.min(Math.max(Number(response.headers.get("Retry-After")) || 2, 1), 10);
        await sleep(retryAfter * 1000);
        return impactGet(path, params, attempt + 1);
      }
      throw new Error(`GET /Mediapartners/{AccountSID}/${path}: HTTP ${response.status}; ${impactErrorDetail(response.status, text)}`);
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new Error("Impact returned invalid JSON");
    }
  };

  try {
    const upsertActions = async (batch: ImpactActionRow[]) => {
      const { error } = await service.from("impact_actions").upsert(batch, { onConflict: "action_id" });
      if (error) throw new Error("Could not save Impact actions");
    };
    const actions = await collectActions({
      days,
      fetchPage: (window: ActionWindow, page: number, pageSize: number) => impactGet("Actions", impactActionParams(window, page, pageSize)),
      upsert: upsertActions,
      wait: () => sleep(150),
    });

    const reportsResult: Record<string, unknown> = { daily_rows: 0, subid_rows: 0, status: "not_available" };
    try {
      const available = await impactGet("Reports");
      const selected = selectPerformanceReports(Array.isArray(available.Reports) ? available.Reports : []);
      const now = new Date();
      const start = new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10);
      const end = now.toISOString().slice(0, 10);
      const runReport = async (report: Record<string, unknown> | undefined) => {
        if (!report?.Id) return null;
        const id = String(report.Id);
        await impactGet(`Reports/${encodeURIComponent(id)}/MetaData`);
        const payload = await impactGet(`Reports/${encodeURIComponent(id)}`, { START_DATE: start, END_DATE: end });
        return payload;
      };
      const dailyPayload = await runReport(selected.daily);
      const dailyRows = dailyPayload && Array.isArray(dailyPayload.Records) ? parseDailyReport(dailyPayload.Records) : [];
      if (dailyRows.length) {
        const { error } = await service.from("impact_daily").upsert(dailyRows, { onConflict: "date,currency" });
        if (error) throw new Error("Could not save Impact daily report");
      }
      reportsResult.daily_rows = dailyRows.length;
      reportsResult.daily_clicks = dailyRows.reduce((sum, row) => sum + row.clicks, 0);
      reportsResult.daily_status = selected.daily ? (dailyRows.length ? "synced" : "no_dated_rows") : "not_available";

      const subIdPayload = await runReport(selected.subId);
      const subIdRows = subIdPayload && Array.isArray(subIdPayload.Records) ? parseSubIdClickReport(subIdPayload.Records) : [];
      if (subIdRows.length) {
        const { error } = await service.from("impact_clicks_daily").upsert(subIdRows, { onConflict: "date,subid1" });
        if (error) throw new Error("Could not save Impact Sub ID clicks");
      }
      reportsResult.subid_rows = subIdRows.length;
      reportsResult.subid_report_records = Array.isArray(subIdPayload?.Records) ? subIdPayload.Records.length : 0;
      reportsResult.subid_status = selected.subId ? (subIdRows.length ? "synced" : "no_dated_rows") : "not_available";
      reportsResult.status = "complete";
    } catch (error) {
      reportsResult.status = "partial";
      reportsResult.error = error instanceof Error ? error.message : "Report sync failed";
    }

    return json({
      status: "ok",
      days,
      actions_synced: actions.rows.length,
      api_requests: actions.requests,
      event_date_range: actions.rows.length ? {
        first: actions.rows.map((row) => row.event_date).filter(Boolean).sort()[0],
        last: actions.rows.map((row) => row.event_date).filter(Boolean).sort().at(-1),
      } : null,
      ...summarizeActions(actions.rows),
      reports: reportsResult,
    });
  } catch (error) {
    console.error("impact-sync failed", error instanceof Error ? error.message : "unknown error");
    return json({ error: error instanceof Error ? error.message : "Impact sync failed" }, 502);
  }
});
