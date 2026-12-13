export type ImpactAction = Record<string, unknown>;

export type ImpactActionRow = {
  action_id: string;
  campaign_name: string | null;
  action_tracker: string | null;
  state: string | null;
  event_date: string | null;
  locking_date: string | null;
  clearing_date: string | null;
  amount: string | null;
  payout: string | null;
  currency: string | null;
  subid1: string | null;
  subid2: string | null;
  subid3: string | null;
  shared_id: string | null;
  referring_type: string | null;
  referring_url: string | null;
  raw: ImpactAction;
};

export type ActionWindow = { start: string; end: string };

export function impactActionParams(window: ActionWindow, page: number, pageSize: number) {
  // Impact expects whole-second ISO timestamps rather than fractional seconds.
  return {
    ActionDateStart: window.start.replace(/\.\d{3}Z$/, 'Z'),
    ActionDateEnd: window.end.replace(/\.\d{3}Z$/, 'Z'),
    Page: String(page),
    PageSize: String(pageSize),
  };
}

export function impactErrorDetail(status: number, body: string): string {
  if (status === 401) return 'authentication rejected';
  if (status === 403) return /scope|permission|access/i.test(body) ? 'read permission rejected' : 'access forbidden';
  if (status === 400) {
    if (/date|timestamp|ISO/i.test(body)) return 'date parameter rejected';
    if (/page/i.test(body)) return 'pagination parameter rejected';
    return 'request parameters rejected';
  }
  return 'request failed';
}

const text = (value: unknown): string | null => {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  return String(value);
};

const decimal = (value: unknown): string | null => {
  const parsed = text(value)?.replace(/,/g, "") ?? null;
  if (!parsed || !/^-?\d+(?:\.\d+)?$/.test(parsed)) return null;
  return parsed;
};

const dateTime = (value: unknown): string | null => {
  const parsed = text(value);
  if (!parsed) return null;
  const date = new Date(parsed);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

export function parseImpactAction(action: ImpactAction): ImpactActionRow {
  const actionId = text(action.Id);
  if (!actionId) throw new Error("Impact action is missing Id");
  return {
    action_id: actionId,
    campaign_name: text(action.CampaignName),
    action_tracker: text(action.ActionTrackerName) ?? text(action.ActionTracker),
    state: text(action.State)?.toUpperCase() ?? null,
    event_date: dateTime(action.EventDate),
    locking_date: dateTime(action.LockingDate),
    clearing_date: dateTime(action.ClearedDate) ?? dateTime(action.ClearingDate),
    amount: decimal(action.Amount),
    payout: decimal(action.Payout),
    currency: text(action.Currency)?.toUpperCase() ?? null,
    subid1: text(action.SubId1),
    subid2: text(action.SubId2),
    subid3: text(action.SubId3),
    shared_id: text(action.SharedId),
    referring_type: text(action.ReferringType),
    referring_url: text(action.ReferringUrl),
    raw: action,
  };
}

export function actionWindows(days: number, now = new Date()): ActionWindow[] {
  if (!Number.isInteger(days) || days < 1 || days > 120) throw new Error("days must be an integer from 1 to 120");
  const windows: ActionWindow[] = [];
  const rangeStart = now.getTime() - days * 86_400_000;
  for (let start = rangeStart; start < now.getTime();) {
    const end = Math.min(start + 45 * 86_400_000, now.getTime());
    windows.push({ start: new Date(start).toISOString(), end: new Date(end).toISOString() });
    start = end;
  }
  return windows;
}

export async function upsertInBatches<T>(
  rows: T[],
  upsert: (batch: T[]) => Promise<void>,
  batchSize = 500,
): Promise<void> {
  for (let index = 0; index < rows.length; index += batchSize) {
    await upsert(rows.slice(index, index + batchSize));
  }
}

type ActionPage = { Actions?: ImpactAction[]; "@numpages"?: string | number };

export async function collectActions(options: {
  days: number;
  now?: Date;
  fetchPage: (window: ActionWindow, page: number, pageSize: number) => Promise<ActionPage>;
  upsert: (rows: ImpactActionRow[]) => Promise<void>;
  wait?: () => Promise<void>;
}): Promise<{ rows: ImpactActionRow[]; requests: number }> {
  const rows: ImpactActionRow[] = [];
  let requests = 0;
  for (const window of actionWindows(options.days, options.now)) {
    let page = 1;
    let pages = 1;
    do {
      if (requests > 0 && options.wait) await options.wait();
      const payload = await options.fetchPage(window, page, 1000);
      requests += 1;
      if (!Array.isArray(payload.Actions)) throw new Error("Impact Actions response is invalid");
      rows.push(...payload.Actions.map(parseImpactAction));
      const parsedPages = Number(payload["@numpages"] ?? 1);
      pages = Number.isInteger(parsedPages) && parsedPages >= 1 ? Math.min(parsedPages, 1000) : 1;
      page += 1;
    } while (page <= pages);
  }
  await upsertInBatches(rows, options.upsert);
  return { rows, requests };
}

const normalizedEntries = (record: Record<string, unknown>) =>
  Object.entries(record).map(([key, value]) => [key.toLowerCase().replace(/[^a-z0-9]/g, ""), value] as const);

const field = (entries: ReturnType<typeof normalizedEntries>, names: string[]) => {
  for (const name of names) {
    const found = entries.find(([key]) => key === name);
    if (found && found[1] !== "" && found[1] !== null && found[1] !== undefined) return found[1];
  }
  return null;
};

const dayOnly = (value: unknown): string | null => {
  const raw = text(value);
  if (!raw) return null;
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
};

const integer = (value: unknown): number => {
  const parsed = Number(text(value)?.replace(/,/g, "") ?? 0);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
};

export type ImpactDailyRow = { date: string; currency: string; clicks: number; actions: number; sale_amount: string; payout: string };

export function parseDailyReport(records: Record<string, unknown>[]): ImpactDailyRow[] {
  const rows: ImpactDailyRow[] = [];
  for (const record of records) {
    const entries = normalizedEntries(record);
    const date = dayOnly(field(entries, ["sortdate", "date", "datedisplay", "day", "eventdate", "performancedate"]));
    if (!date) continue;
    rows.push({
      date,
      currency: text(field(entries, ["currency", "saleamountcurrency", "payoutcurrency"]))?.toUpperCase() ?? "",
      clicks: integer(field(entries, ["clicks", "click"])),
      actions: integer(field(entries, ["actions", "action", "conversions"])),
      sale_amount: decimal(field(entries, ["saleamount", "salezzzamount", "sales", "amount", "revenue"])) ?? "0",
      payout: decimal(field(entries, ["payout", "commission", "earnings", "actioncost"])) ?? "0",
    });
  }
  return rows;
}

export type ImpactClicksDailyRow = { date: string; subid1: string; clicks: number };

export function parseSubIdClickReport(records: Record<string, unknown>[]): ImpactClicksDailyRow[] {
  const rows: ImpactClicksDailyRow[] = [];
  for (const record of records) {
    const entries = normalizedEntries(record);
    const date = dayOnly(field(entries, ["date", "day", "eventdate", "performancedate"]));
    if (!date) continue;
    rows.push({
      date,
      subid1: text(field(entries, ["subid1", "pubsubid1", "subid", "subaffiliateid"])) ?? "",
      clicks: integer(field(entries, ["clicks", "click"])),
    });
  }
  return rows;
}

export function selectPerformanceReports(reports: Record<string, unknown>[]) {
  const accessible = reports.filter((report) => report.ApiAccessible === true);
  const named = (pattern: RegExp) => accessible.find((report) => pattern.test(String(report.Name ?? "")));
  return {
    daily: named(/^performance by day$/i),
    subId: named(/^performance by sub\s*id(?:\s*(?:and|&)\s*shared\s*id)?$/i),
  };
}

export function summarizeActions(rows: ImpactActionRow[]) {
  const byState: Record<string, { actions: number; sale_amount: number; payout: number; currencies: string[] }> = {};
  const bySubId: Record<string, number> = {};
  for (const row of rows) {
    const state = row.state ?? "UNKNOWN";
    const bucket = byState[state] ??= { actions: 0, sale_amount: 0, payout: 0, currencies: [] };
    bucket.actions += 1;
    bucket.sale_amount += Number(row.amount ?? 0);
    bucket.payout += Number(row.payout ?? 0);
    if (row.currency && !bucket.currencies.includes(row.currency)) bucket.currencies.push(row.currency);
    const subId = row.subid1 || "(ללא SubId1)";
    bySubId[subId] = (bySubId[subId] ?? 0) + 1;
  }
  return {
    byState,
    topSubIds: Object.entries(bySubId).sort((a, b) => b[1] - a[1]).slice(0, 10),
  };
}
