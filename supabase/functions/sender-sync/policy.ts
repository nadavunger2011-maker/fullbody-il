export const SENDER_GROUP_ID = "bmPOy3";
export const SENDER_SUBSCRIBERS_URL = "https://api.sender.net/v2/subscribers";
export const SENDER_GROUP_URL = `https://api.sender.net/v2/subscribers/groups/${SENDER_GROUP_ID}`;

export type SenderSubscriberRow = {
  id: string;
  email: string;
  first_name: string | null;
  marketing_consent: boolean | null;
  sender_synced_at: string | null;
};

export type SenderSubscriberPayload = {
  email: string;
  firstname: string;
  groups: string[];
  trigger_automation: boolean;
};

export type SenderApiResult = {
  ok: boolean;
  status: number;
  body?: unknown;
};

export type SenderSyncResult = {
  status: "synced" | "skipped" | "failed";
  reason?: "no_consent" | "already_synced";
  stage?: "subscribers" | "group";
  httpStatus?: number;
};

export function senderSubscriberPayload(row: SenderSubscriberRow): SenderSubscriberPayload {
  if (row.marketing_consent !== true) throw new Error("Explicit marketing consent is required");
  return {
    email: row.email,
    firstname: row.first_name ?? "",
    groups: [SENDER_GROUP_ID],
    trigger_automation: true,
  };
}

export function senderGroupPayload(row: SenderSubscriberRow): { subscribers: string[] } {
  if (row.marketing_consent !== true) throw new Error("Explicit marketing consent is required");
  return { subscribers: [row.email] };
}

export function isExistingSubscriberResponse(status: number, body: unknown): boolean {
  if (status === 409) return true;
  if (status !== 400 && status !== 422) return false;
  const detail = typeof body === "string" ? body : JSON.stringify(body ?? "");
  return /already\s+exists|already\s+registered|duplicate|subscriber\s+exists/i.test(detail);
}

export async function syncSenderSubscriber(
  row: SenderSubscriberRow,
  dependencies: {
    createSubscriber: (payload: SenderSubscriberPayload) => Promise<SenderApiResult>;
    addToGroup: (payload: { subscribers: string[] }) => Promise<SenderApiResult>;
    markSynced: (subscriberId: string) => Promise<void>;
  },
): Promise<SenderSyncResult> {
  if (row.marketing_consent !== true) return { status: "skipped", reason: "no_consent" };
  if (row.sender_synced_at) return { status: "skipped", reason: "already_synced" };

  const created = await dependencies.createSubscriber(senderSubscriberPayload(row));
  if (!created.ok) {
    if (!isExistingSubscriberResponse(created.status, created.body)) {
      return { status: "failed", stage: "subscribers", httpStatus: created.status };
    }
    const grouped = await dependencies.addToGroup(senderGroupPayload(row));
    if (!grouped.ok) return { status: "failed", stage: "group", httpStatus: grouped.status };
  }

  await dependencies.markSynced(row.id);
  return { status: "synced" };
}
