import { describe, expect, it, vi } from 'vitest';
import {
  actionWindows,
  impactActionParams,
  impactErrorDetail,
  collectActions,
  parseDailyReport,
  parseImpactAction,
  parseSubIdClickReport,
  selectPerformanceReports,
  summarizeActions,
  upsertInBatches,
  type ActionWindow,
} from '../../supabase/functions/impact-sync/policy';

describe('Impact action parsing', () => {
  it('maps the official Actions fields without inventing a referring URL', () => {
    const raw = {
      Id: '1000.4636.158133', CampaignName: 'Acme Campaign', ActionTrackerName: 'Sale', State: 'pending',
      Payout: '0.88', Amount: '21.99', Currency: 'usd', EventDate: '2024-09-10T10:42:38-07:00',
      LockingDate: '2024-09-26T00:00:00-07:00', ClearedDate: '', SharedId: 'RT-19247423',
      SubId1: 'cookbook-mug-brownie', SubId2: 'meta', SubId3: '', ReferringType: 'CLICK_COOKIE', ReferringDomain: 'fullbody.co.il',
    };
    expect(parseImpactAction(raw)).toMatchObject({
      action_id: raw.Id, campaign_name: 'Acme Campaign', action_tracker: 'Sale', state: 'PENDING',
      amount: '21.99', payout: '0.88', currency: 'USD', subid1: 'cookbook-mug-brownie', subid2: 'meta',
      shared_id: 'RT-19247423', referring_type: 'CLICK_COOKIE', referring_url: null, clearing_date: null, raw,
    });
    expect(parseImpactAction(raw).event_date).toBe('2024-09-10T17:42:38.000Z');
  });

  it('uses ClearedDate and ReferringUrl when supplied and handles comma decimals safely', () => {
    const row = parseImpactAction({ Id: 42, Amount: '1,234.50', Payout: 12, ClearedDate: '2026-01-02', ReferringUrl: 'https://example.com' });
    expect(row).toMatchObject({ action_id: '42', amount: '1234.50', payout: '12', clearing_date: '2026-01-02T00:00:00.000Z', referring_url: 'https://example.com' });
    expect(parseImpactAction({ Id: 'bad', Amount: '$20' }).amount).toBeNull();
    expect(() => parseImpactAction({})).toThrow('missing Id');
  });
});

describe('Impact date windows and pagination', () => {
  const now = new Date('2026-12-13T15:00:00Z');
  it('sends event date boundaries as whole-second timestamps', () => {
    expect(impactActionParams({ start: '2026-08-15T15:00:00.123Z', end: '2026-09-29T15:00:00.123Z' }, 2, 1000)).toEqual({
      ActionDateStart: '2026-08-15T15:00:00Z', ActionDateEnd: '2026-09-29T15:00:00Z', Page: '2', PageSize: '1000',
    });
  });
  it('reports only safe error categories, never upstream response content', () => {
    expect(impactErrorDetail(400, 'invalid date: private upstream data')).toBe('date parameter rejected');
    expect(impactErrorDetail(401, 'private upstream data')).toBe('authentication rejected');
    expect(impactErrorDetail(403, 'scope denied: private upstream data')).toBe('read permission rejected');
  });
  it('uses one 45-day window by default scale and three for the 120-day backfill', () => {
    expect(actionWindows(45, now)).toHaveLength(1);
    const windows = actionWindows(120, now);
    expect(windows).toHaveLength(3);
    expect(windows[0].start).toBe('2026-08-15T15:00:00.000Z');
    expect(windows[2].end).toBe(now.toISOString());
    expect(() => actionWindows(121, now)).toThrow();
    expect(() => actionWindows(0, now)).toThrow();
  });

  it('reads every page in every window and upserts the mapped rows', async () => {
    const fetchPage = vi.fn(async (_window: ActionWindow, page: number, _pageSize: number) => ({
      '@numpages': page === 1 ? '2' : '2',
      Actions: [{ Id: `id-${page}`, Amount: '10', Payout: '1' }],
    }));
    const upsert = vi.fn(async () => {});
    const result = await collectActions({ days: 45, now, fetchPage, upsert });
    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(fetchPage.mock.calls.map((call) => call[2])).toEqual([1000, 1000]);
    expect(result.rows.map((row) => row.action_id)).toEqual(['id-1', 'id-2']);
    expect(upsert).toHaveBeenCalledWith(result.rows);
  });

  it('batches upserts at 500 records without dropping the final batch', async () => {
    const upsert = vi.fn(async (_rows: { id: number }[]) => {});
    const rows = Array.from({ length: 1001 }, (_, id) => ({ id }));
    await upsertInBatches(rows, upsert);
    expect(upsert.mock.calls.map((call) => call[0].length)).toEqual([500, 500, 1]);
  });
});

describe('Impact daily reports', () => {
  it('maps the live Performance by Day column aliases', () => {
    expect(parseDailyReport([{ date_display: '2026-11-28', Clicks: '5', Actions: '1', Sale_zzzAmount: '200.25', Action_Cost: '10.01' }])).toEqual([
      { date: '2026-11-28', currency: '', clicks: 5, actions: 1, sale_amount: '200.25', payout: '10.01' },
    ]);
    expect(parseSubIdClickReport([{ date_: '2026-11-28', pubsubid1_: 'guide', Clicks: 5 }])).toEqual([{ date: '2026-11-28', subid1: 'guide', clicks: 5 }]);
  });
  it('parses daily clicks, actions, sales and payout with normalized report columns', () => {
    expect(parseDailyReport([
      { Date: '2026-12-01', Clicks: '1,200', Actions: '8', 'Sale Amount': '900.50', Payout: '45.20', Currency: 'usd' },
      { Date: '', Clicks: 99 },
    ])).toEqual([{ date: '2026-12-01', currency: 'USD', clicks: 1200, actions: 8, sale_amount: '900.50', payout: '45.20' }]);
  });

  it('stores Sub ID clicks only when the report supplies a date', () => {
    expect(parseSubIdClickReport([
      { Date: '2026-12-02', SubId1: 'cookbook-list', Clicks: '14' },
      { SubId1: 'aggregate-only', Clicks: 100 },
    ])).toEqual([{ date: '2026-12-02', subid1: 'cookbook-list', clicks: 14 }]);
  });

  it('selects only API-accessible Performance by Day and Sub ID reports', () => {
    const selected = selectPerformanceReports([
      { Id: 'day-off', Name: 'Performance by Day', ApiAccessible: false },
      { Id: 'day', Name: 'Performance by Day', ApiAccessible: true },
      { Id: 'sub', Name: 'Performance by Sub ID and Shared ID', ApiAccessible: true },
      { Id: 'other', Name: 'Action Listing', ApiAccessible: true },
    ]);
    expect(selected.daily).toMatchObject({ Id: 'day' });
    expect(selected.subId).toMatchObject({ Id: 'sub' });
  });
});

describe('Impact aggregate response', () => {
  it('aggregates by state and ranks SubId1 without customer fields', () => {
    const rows = [
      parseImpactAction({ Id: '1', State: 'APPROVED', Amount: '100', Payout: '5', Currency: 'USD', SubId1: 'b' }),
      parseImpactAction({ Id: '2', State: 'APPROVED', Amount: '50', Payout: '2', Currency: 'USD', SubId1: 'a' }),
      parseImpactAction({ Id: '3', State: 'REVERSED', Amount: '50', Payout: '0', Currency: 'USD', SubId1: 'b' }),
    ];
    const result = summarizeActions(rows);
    expect(result.byState.APPROVED).toMatchObject({ actions: 2, sale_amount: 150, payout: 7, currencies: ['USD'] });
    expect(result.byState.REVERSED.actions).toBe(1);
    expect(result.topSubIds).toContainEqual(['b', 2]);
    expect(JSON.stringify(result)).not.toContain('CustomerCity');
  });
});
