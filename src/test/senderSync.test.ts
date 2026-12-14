import { describe, expect, it, vi } from 'vitest';
import {
  SENDER_GROUP_ID,
  SENDER_GROUP_URL,
  SENDER_SUBSCRIBERS_URL,
  isExistingSubscriberResponse,
  senderGroupPayload,
  senderSubscriberPayload,
  syncSenderSubscriber,
  type SenderSubscriberRow,
} from '../../supabase/functions/sender-sync/policy';

const row = (overrides: Partial<SenderSubscriberRow> = {}): SenderSubscriberRow => ({
  id: '8a80e70e-c129-4a1f-b5d2-74c1f43f0f7a',
  email: 'person@example.com',
  first_name: 'Dana',
  marketing_consent: true,
  sender_synced_at: null,
  ...overrides,
});

const dependencies = () => ({
  createSubscriber: vi.fn(async () => ({ ok: true, status: 200, body: {} })),
  addToGroup: vi.fn(async () => ({ ok: true, status: 200, body: {} })),
  markSynced: vi.fn(async (_subscriberId: string) => {}),
});

describe('Sender subscriber payloads', () => {
  it('uses the exact cookbook group and automation payload', () => {
    expect(SENDER_SUBSCRIBERS_URL).toBe('https://api.sender.net/v2/subscribers');
    expect(SENDER_GROUP_URL).toBe('https://api.sender.net/v2/subscribers/groups/bmPOy3');
    expect(senderSubscriberPayload(row())).toEqual({
      email: 'person@example.com',
      firstname: 'Dana',
      groups: ['bmPOy3'],
      trigger_automation: true,
    });
    expect(SENDER_GROUP_ID).toBe('bmPOy3');
    expect(senderGroupPayload(row({ first_name: null }))).toEqual({ subscribers: ['person@example.com'] });
    expect(senderSubscriberPayload(row({ first_name: null })).firstname).toBe('');
  });

  it.each([false, null])('never builds a Sender payload when consent is %s', (consent) => {
    expect(() => senderSubscriberPayload(row({ marketing_consent: consent }))).toThrow('Explicit marketing consent');
    expect(() => senderGroupPayload(row({ marketing_consent: consent }))).toThrow('Explicit marketing consent');
  });
});

describe('Sender sync consent and success rules', () => {
  it.each([false, null])('never sends or marks a row when consent is %s', async (consent) => {
    const deps = dependencies();
    expect(await syncSenderSubscriber(row({ marketing_consent: consent }), deps)).toEqual({ status: 'skipped', reason: 'no_consent' });
    expect(deps.createSubscriber).not.toHaveBeenCalled();
    expect(deps.addToGroup).not.toHaveBeenCalled();
    expect(deps.markSynced).not.toHaveBeenCalled();
  });

  it('does not resend a row that already has a success timestamp', async () => {
    const deps = dependencies();
    expect(await syncSenderSubscriber(row({ sender_synced_at: '2026-12-14T12:00:00Z' }), deps)).toEqual({ status: 'skipped', reason: 'already_synced' });
    expect(deps.createSubscriber).not.toHaveBeenCalled();
    expect(deps.markSynced).not.toHaveBeenCalled();
  });

  it('marks the subscriber synced only after Sender accepts the subscriber', async () => {
    const deps = dependencies();
    expect(await syncSenderSubscriber(row(), deps)).toEqual({ status: 'synced' });
    expect(deps.createSubscriber).toHaveBeenCalledWith({
      email: 'person@example.com', firstname: 'Dana', groups: ['bmPOy3'], trigger_automation: true,
    });
    expect(deps.addToGroup).not.toHaveBeenCalled();
    expect(deps.markSynced).toHaveBeenCalledWith(row().id);
  });

  it('adds an existing subscriber to the cookbook group before marking success', async () => {
    const deps = dependencies();
    deps.createSubscriber.mockResolvedValueOnce({ ok: false, status: 422, body: { message: 'Subscriber already exists' } });
    expect(await syncSenderSubscriber(row(), deps)).toEqual({ status: 'synced' });
    expect(deps.addToGroup).toHaveBeenCalledWith({ subscribers: ['person@example.com'] });
    expect(deps.markSynced).toHaveBeenCalledWith(row().id);
  });

  it('does not mark failures or unsuccessful existing-subscriber group adds as synced', async () => {
    const rejected = dependencies();
    rejected.createSubscriber.mockResolvedValueOnce({ ok: false, status: 401, body: { message: 'private upstream response' } });
    expect(await syncSenderSubscriber(row(), rejected)).toEqual({ status: 'failed', stage: 'subscribers', httpStatus: 401 });
    expect(rejected.addToGroup).not.toHaveBeenCalled();
    expect(rejected.markSynced).not.toHaveBeenCalled();

    const groupRejected = dependencies();
    groupRejected.createSubscriber.mockResolvedValueOnce({ ok: false, status: 409, body: null });
    groupRejected.addToGroup.mockResolvedValueOnce({ ok: false, status: 403, body: null });
    expect(await syncSenderSubscriber(row(), groupRejected)).toEqual({ status: 'failed', stage: 'group', httpStatus: 403 });
    expect(groupRejected.markSynced).not.toHaveBeenCalled();
  });

  it('recognizes only conflict or explicit existing-subscriber responses for the group fallback', () => {
    expect(isExistingSubscriberResponse(409, null)).toBe(true);
    expect(isExistingSubscriberResponse(422, { message: 'Subscriber already exists' })).toBe(true);
    expect(isExistingSubscriberResponse(400, 'duplicate subscriber')).toBe(true);
    expect(isExistingSubscriberResponse(400, { message: 'Invalid request' })).toBe(false);
    expect(isExistingSubscriberResponse(401, { message: 'Subscriber already exists' })).toBe(false);
  });
});
