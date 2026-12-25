import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { pickActivePromo, sortPromos, promoStatus, formatCouponDate, couponLastUpdated, couponFaq, couponPageHtml, withCouponSubId, loadCouponRows, COUPON_NO_ACTIVE, type PromoRow } from '@/lib/iherbCoupon';
import { classifyOutbound } from '@/lib/outboundClicks';

const url = 'https://iherb.pxf.io/c/3215306/1665867/19332?subId1=site-dealbox&u=https%3A%2F%2Fwww.iherb.com%2Fspecials';
const row = (code: string, active: boolean, expires_at: string, created_at: string): PromoRow =>
  ({ code, active, expires_at, created_at, headline: `h-${code}`, detail: null, target_url: url, sub_id: 'x', status_note: null });
const rows = [
  row('NOV26HB', false, '2026-11-18T18:00:00Z', '2026-11-30T22:00:00Z'),
  row('BFCMSALE30', true, '2026-12-02T18:00:00Z', '2026-11-26T13:43:00Z'),
  row('NOVDEAL26', false, '2026-12-02T18:00:00Z', '2026-11-30T22:00:00Z'),
];
const during = Date.UTC(2026, 11, 1), after = Date.UTC(2026, 11, 3);

describe('iHerb coupon page rules', () => {
  it('shows only an active, unexpired code as current', () => {
    expect(pickActivePromo(rows, during)?.code).toBe('BFCMSALE30');
    expect(pickActivePromo(rows, after)).toBeNull();
  });
  it('features the strongest active code, not the most recently added', () => {
    const live = [
      { ...row('GOLDIL', true, '2026-12-31T21:59:00Z', '2026-12-24T22:26:00Z'), headline: '10% הנחה בהזמנות מעל 400 ₪' },
      { ...row('NEW20', true, '2026-12-31T21:59:00Z', '2026-12-24T22:25:00Z'), headline: '20% הנחה להזמנה ראשונה' },
      { ...row('LASTSALE26', true, '2026-12-26T19:00:00Z', '2026-12-24T22:24:00Z'), headline: '20% הנחה בהזמנות מעל 264.72 ₪' },
    ];
    const now = Date.UTC(2026, 11, 25);
    expect(pickActivePromo(live, now)?.code).toBe('LASTSALE26');
    expect(sortPromos(live, now).map(r => r.code)).toEqual(['LASTSALE26', 'NEW20', 'GOLDIL']);
    expect(couponFaq(pickActivePromo(live, now))[0][1]).toContain('LASTSALE26');
  });
  it('lists the active code first, then newest end date', () => {
    expect(sortPromos(rows, during).map(r => r.code)).toEqual(['BFCMSALE30', 'NOVDEAL26', 'NOV26HB']);
  });
  it('labels codes פעיל / פג, and a code switched off before its end date as replaced', () => {
    expect(promoStatus(rows[1], during)).toBe('פעיל');
    expect(promoStatus(rows[0], during)).toBe('פג');
    expect(promoStatus(rows[2], during)).toBe('הוחלף');
    expect(promoStatus(rows[1], after)).toBe('פג');
  });
  it('formats dates dd/mm/yyyy in Israel time', () => {
    expect(formatCouponDate('2026-12-02T18:00:00Z')).toBe('02/12/2026');
    expect(formatCouponDate('2026-11-30T22:34:00Z')).toBe('01/12/2026');
    expect(couponLastUpdated(rows)).toBe('01/12/2026');
  });
  it('answers the first FAQ from the active code, or says none is active', () => {
    expect(couponFaq(pickActivePromo(rows, during))[0][1]).toContain('BFCMSALE30');
    expect(couponFaq(null)[0][1]).toBe(COUPON_NO_ACTIVE);
    expect(couponFaq(null)).toHaveLength(4);
  });
  it('prerenders the active code with one affiliate link; expired codes are plain text', () => {
    const doc = new DOMParser().parseFromString(couponPageHtml(rows, during), 'text/html');
    const affiliate = [...doc.querySelectorAll('a[href*="iherb.pxf.io"]')];
    expect(affiliate).toHaveLength(1);
    expect(affiliate[0].getAttribute('rel')).toBe('sponsored nofollow noopener');
    expect(affiliate[0].getAttribute('href')).toContain('subId1=site-coupon-page');
    expect(doc.querySelector('[data-iherb-dealbox]')?.textContent).toContain('BFCMSALE30');
    expect(doc.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(doc.querySelectorAll('tbody a')).toHaveLength(0);
  });
  it('prerenders the Telegram fallback and no affiliate link when no code is active', () => {
    const doc = new DOMParser().parseFromString(couponPageHtml(rows, after), 'text/html');
    expect(doc.querySelectorAll('a[href*="iherb.pxf.io"]')).toHaveLength(0);
    expect(doc.querySelector('[data-coupon-none]')?.textContent).toContain(COUPON_NO_ACTIVE);
    expect(classifyOutbound(doc.querySelector('[data-coupon-none] a')!.getAttribute('href')!)).toBe('telegram_click');
  });
  it('attributes coupon-page clicks to the page and keeps them tracked as affiliate clicks', () => {
    const u = withCouponSubId(url);
    expect(u).toContain('subId1=site-coupon-page');
    expect(u).toContain('u=https%3A%2F%2Fwww.iherb.com%2Fspecials');
    expect(classifyOutbound(u)).toBe('affiliate_click');
  });
  it('is in the sitemap and llms.txt', () => {
    expect(readFileSync('public/sitemap.xml', 'utf8')).toContain('<loc>https://fullbody.co.il/iherb-coupon</loc>');
    expect(readFileSync('public/llms.txt', 'utf8')).toContain('https://fullbody.co.il/iherb-coupon');
  });
  it('build falls back to the committed snapshot, loudly, when codes cannot be read', async () => {
    const snapshot = JSON.parse(readFileSync('src/data/iherbCouponsSnapshot.json', 'utf8')) as PromoRow[];
    expect(snapshot.map(r => r.code)).toEqual(expect.arrayContaining(['BFCMSALE30', 'NOV26HB', 'NOVDEAL26']));
    const errors: string[] = [];
    const failed = await loadCouponRows(() => Promise.reject(new Error('timeout')), snapshot, m => errors.push(m));
    expect(failed).toBe(snapshot);
    expect(errors).toHaveLength(1);
    expect(await loadCouponRows(() => Promise.resolve([]), snapshot, m => errors.push(m))).toBe(snapshot);
    expect(errors).toHaveLength(2);
    expect(await loadCouponRows(() => Promise.resolve(rows), snapshot, m => errors.push(m))).toBe(rows);
    expect(errors).toHaveLength(2);
    // Historical active/expired behavior uses fixed fixtures, not the changing live snapshot.
    const html = couponPageHtml(rows, during);
    expect(html).toContain('BFCMSALE30');
    expect(html).toContain('subId1=site-coupon-page');
    expect(html).not.toContain(COUPON_NO_ACTIVE);
    const expired = couponPageHtml(rows, after);
    expect(expired).toContain(COUPON_NO_ACTIVE);
    expect(expired).toContain('<td dir="ltr">BFCMSALE30</td>');
    expect(expired).not.toContain('iherb.pxf.io');
  });
  it('keeps the disabled BFCMSALE30 snapshot row expired after December 2', () => {
    const snapshot = JSON.parse(readFileSync('src/data/iherbCouponsSnapshot.json', 'utf8')) as PromoRow[];
    const promo = snapshot.find(r => r.code === 'BFCMSALE30');
    expect(promo).toBeDefined();
    if (!promo) throw new Error('Missing BFCMSALE30 history');
    expect(promo.active).toBe(false);
    expect(promoStatus(promo, Date.UTC(2026, 11, 8))).toBe('פג');
    expect(pickActivePromo([promo], Date.UTC(2026, 11, 8))).toBeNull();
  });
});
