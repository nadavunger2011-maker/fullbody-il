import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import {
  SENDER_GROUP_URL,
  SENDER_SUBSCRIBERS_URL,
  senderGroupPayload,
  senderSubscriberPayload,
  syncSenderSubscriber,
  type SenderApiResult,
  type SenderSubscriberRow,
  type SenderSyncResult,
} from "./policy.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const backendUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!backendUrl || !serviceKey) return json({ error: "Server configuration missing" }, 500);

  const serviceAuthorized = (req.headers.get("Authorization") ?? "") === `Bearer ${serviceKey}`;

  let body: { subscriber_id?: unknown; backfill?: unknown } = {};
  try {
    const raw = await req.text();
    body = raw ? JSON.parse(raw) : {};
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  if (body.backfill !== undefined && typeof body.backfill !== "boolean") {
    return json({ error: "backfill must be boolean" }, 400);
  }
  const backfill = body.backfill === true;
  if (backfill && !serviceAuthorized) return json({ error: "Service role required for backfill" }, 403);
  if (backfill && body.subscriber_id !== undefined) {
    return json({ error: "Choose subscriber_id or backfill, not both" }, 400);
  }
  if (!backfill && (typeof body.subscriber_id !== "string" || !UUID.test(body.subscriber_id))) {
    return json({ error: "A valid subscriber_id is required" }, 400);
  }

  const senderToken = (Deno.env.get("SENDER_API_TOKEN") ?? Deno.env.get("sender_api_token"))?.trim();
  if (!senderToken) return json({ error: "Sender API token not configured" }, 503);

  const service = createClient(backendUrl, serviceKey);
  const senderPost = async (url: string, payload: unknown): Promise<SenderApiResult> => {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${senderToken}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const text = await response.text();
    let responseBody: unknown = text;
    try {
      responseBody = text ? JSON.parse(text) : null;
    } catch {
      // The fixed status and response text are enough to identify an existing subscriber.
    }
    return { ok: response.ok, status: response.status, body: responseBody };
  };

  const syncRow = async (row: SenderSubscriberRow): Promise<SenderSyncResult> => {
    try {
      const result = await syncSenderSubscriber(row, {
        createSubscriber: (payload) => senderPost(SENDER_SUBSCRIBERS_URL, payload),
        addToGroup: (payload) => senderPost(SENDER_GROUP_URL, payload),
        markSynced: async (subscriberId) => {
          const { error } = await service
            .from("cookbook_subscribers")
            .update({ sender_synced_at: new Date().toISOString() })
            .eq("id", subscriberId)
            .is("sender_synced_at", null);
          if (error) throw new Error("Could not save Sender sync timestamp");
        },
      });
      if (result.status === "failed") {
        console.error(`sender-sync subscriber ${row.id} failed at ${result.stage}: HTTP ${result.httpStatus}`);
      }
      return result;
    } catch {
      console.error(`sender-sync subscriber ${row.id} failed during request or timestamp update`);
      return { status: "failed" };
    }
  };

  if (backfill) {
    const { data: rows, error } = await service
      .from("cookbook_subscribers")
      .select("id,email,first_name,marketing_consent,sender_synced_at")
      .eq("marketing_consent", true)
      .is("sender_synced_at", null)
      .order("created_at", { ascending: true })
      .limit(100);
    if (error) {
      console.error("sender-sync backfill query failed");
      return json({ error: "Could not read backfill queue" }, 500);
    }

    const totals = { selected: rows.length, synced: 0, skipped: 0, failed: 0 };
    for (const [index, row] of rows.entries()) {
      const result = await syncRow(row as SenderSubscriberRow);
      totals[result.status] += 1;
      if (index < rows.length - 1) await sleep(150);
    }
    return json({ status: "ok", mode: "backfill", ...totals });
  }

  const subscriberId = body.subscriber_id as string;
  const { data: row, error } = await service
    .from("cookbook_subscribers")
    .select("id,email,first_name,marketing_consent,sender_synced_at")
    .eq("id", subscriberId)
    .maybeSingle();
  if (error) {
    console.error("sender-sync subscriber query failed");
    return json({ error: "Could not read subscriber" }, 500);
  }
  if (!row) return json({ error: "Subscriber not found" }, 404);

  const result = await syncRow(row as SenderSubscriberRow);
  if (result.status === "failed") return json({ error: "Sender sync failed" }, 502);
  return json({ status: "ok", mode: "subscriber", result });
});
