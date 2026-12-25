// Shared content and rules for /iherb-coupon, used by the React page and the build-time prerender
// so the crawlable HTML and the live page cannot drift.
import { TELEGRAM_CHANNEL_URL } from './telegramChannel';

export interface PromoRow {
  code: string; headline: string; detail: string | null; expires_at: string;
  target_url: string; sub_id: string; active: boolean; created_at: string; status_note: string | null;
}

export const COUPON_PATH = '/iherb-coupon';
export const COUPON_NAV_LABEL = 'קוד קופון אייהרב';
export const COUPON_SUB_ID = 'site-coupon-page';
export const COUPON_SELECT = 'code,headline,detail,expires_at,target_url,sub_id,active,created_at,status_note';
export const COUPON_TITLE = 'קוד קופון אייהרב (iHerb) – קודים בדוקים לישראל | FullBody';
export const COUPON_DESCRIPTION = 'קוד קופון אייהרב (iHerb) שבדקנו בעגלה במשלוח לישראל: הקוד הפעיל כרגע, איך משתמשים בו, למה קוד לא עובד וקודים קודמים.';
export const COUPON_H1 = 'קוד קופון אייהרב: קודים שבדקנו לישראל';
export const COUPON_UPDATED_LABEL = 'עודכן לאחרונה:';
export const COUPON_NO_ACTIVE = 'כרגע אין קוד פעיל שבדקנו. קוד חדש עולה קודם בערוץ הטלגרם שלנו.';
export const COUPON_TELEGRAM_BUTTON = 'לערוץ הטלגרם';
export const COUPON_CTA_BUTTON = 'העתיקו את הקוד ועברו לאייהרב';
export const COUPON_DISCLOSURE = 'קישורי שותפים: ייתכן שנקבל עמלה, בלי עלות נוספת עבורכם.';
export const COUPON_ALL_CODES_LABEL = 'כל הקודים';
export const AFFILIATE_REL = 'sponsored nofollow noopener';

export const COUPON_HOW_TITLE = 'איך משתמשים בקוד קופון באייהרב';
export const COUPON_HOW_STEPS = [
  'נכנסים לאייהרב דרך הכפתור',
  'מוסיפים מוצרים לעגלה',
  'מדביקים את הקוד בשדה "קוד קופון" בעגלה',
  'בודקים שההנחה ירדה מהסכום לפני התשלום',
];
export const COUPON_WHY_TITLE = 'למה קוד קופון לא עובד?';
export const COUPON_WHY_ITEMS = [
  'פג תוקף',
  'הקוד לא חל על משלוח לישראל (קרה לנו עם קוד מהניוזלטר – לכן אנחנו בודקים כל קוד בעגלה לפני שמפרסמים)',
  'הקוד לא חל על חלק מהמותגים או המוצרים',
  'קוד אחד בלבד בכל הזמנה',
];
export const COUPON_SAVE_TITLE = 'עוד דרכים לחסוך באייהרב';
export const COUPON_SAVE_PRICE = 'משווים מחיר למנה, לא מחיר לאריזה';
export const COUPON_SAVE_LINKS = [
  { href: '/blog/best-protein-powder-iherb', label: 'השוואת אבקות חלבון' },
  { href: '/blog/best-creatine-iherb', label: 'השוואת קריאטין' },
];
export const COUPON_SAVE_ITEMS = [
  'משלוח חינם מעל 200 ₪ (נבדק בעגלה ב־24.12.2026; הסף נמדד אחרי הנחה)',
  'מצטיידים בתקופות מבצע כמו בלאק פריידיי',
];
export const COUPON_HISTORY_TITLE = 'קודים קודמים';
export const COUPON_HISTORY_HEADERS = ['קוד', 'מה הוא נתן', 'בתוקף עד', 'סטטוס'];
export const COUPON_FAQ_TITLE = 'שאלות נפוצות';

/** Internal link sentences shown next to the deal box. */
export const COUPON_LINK_BEFORE = 'כל הקודים שבדקנו, כולל קודים קודמים, מרוכזים בעמוד ';
export const COUPON_LINK_AFTER = '.';
/** Guides that get the sentence right after their deal box. */
export const COUPON_LINK_GUIDES = ['best-protein-powder-iherb', 'best-creatine-iherb', 'best-magnesium-iherb'];
export const couponLinkHtml = () =>
  `<p data-coupon-link>${COUPON_LINK_BEFORE}<a href="${COUPON_PATH}">${COUPON_NAV_LABEL}</a>${COUPON_LINK_AFTER}</p>`;

const esc = (s: string) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const isPromoActive = (p: Pick<PromoRow, 'active' | 'expires_at'>, now = Date.now()) =>
  p.active && new Date(p.expires_at).getTime() > now;

/** Discount percent named in the headline ("20% הנחה"), 0 when none is named. */
export const promoDiscountPercent = (p: Pick<PromoRow, 'headline'>): number =>
  Number(p.headline.match(/(\d+(?:\.\d+)?)\s*%/)?.[1] ?? 0);

/** Strongest first: highest discount, then earliest expiry, then most recently added. */
const byStrength = <T extends Pick<PromoRow, 'headline' | 'expires_at' | 'created_at'>>(a: T, b: T) =>
  promoDiscountPercent(b) - promoDiscountPercent(a)
  || new Date(a.expires_at).getTime() - new Date(b.expires_at).getTime()
  || b.created_at.localeCompare(a.created_at);

/** The single code shown as current: active, unexpired, strongest discount first. */
export function pickActivePromo<T extends Pick<PromoRow, 'active' | 'headline' | 'expires_at' | 'created_at'>>(rows: T[], now = Date.now()): T | null {
  return rows.filter(r => isPromoActive(r, now)).sort(byStrength)[0] ?? null;
}

/** Active codes first by strength, then expired/replaced by newest end date. */
export function sortPromos<T extends Pick<PromoRow, 'active' | 'headline' | 'expires_at' | 'created_at'>>(rows: T[], now = Date.now()): T[] {
  return [...rows].sort((a, b) =>
    Number(isPromoActive(b, now)) - Number(isPromoActive(a, now))
    || (isPromoActive(a, now) ? byStrength(a, b)
      : new Date(b.expires_at).getTime() - new Date(a.expires_at).getTime()
        || b.created_at.localeCompare(a.created_at)));
}

/** פעיל = active and unexpired; פג = past its end date; a code switched off before its end date was replaced. */
export function promoStatus(p: Pick<PromoRow, 'active' | 'expires_at'>, now = Date.now()): 'פעיל' | 'פג' | 'הוחלף' {
  if (isPromoActive(p, now)) return 'פעיל';
  return new Date(p.expires_at).getTime() > now ? 'הוחלף' : 'פג';
}

/** dd/mm/yyyy in Israel time. */
export function formatCouponDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
}

export function couponLastUpdated(rows: Pick<PromoRow, 'created_at'>[]): string | null {
  const newest = rows.map(r => r.created_at).sort().pop();
  return newest ? formatCouponDate(newest) : null;
}

/** Clicks from the coupon page are attributed to it, whatever sub id the stored link carries. */
export function withCouponSubId(url: string, subId = COUPON_SUB_ID): string {
  try { const u = new URL(url); u.searchParams.set('subId1', subId); return u.toString(); } catch { return url; }
}

export function couponFaq(active: Pick<PromoRow, 'code' | 'headline' | 'expires_at' | 'status_note'> | null): [string, string][] {
  const current = active
    ? `כן. הקוד ${active.code} – ${active.headline}. בתוקף עד ${formatCouponDate(active.expires_at)}.${active.status_note ? ` ${active.status_note}.` : ''}`
    : COUPON_NO_ACTIVE;
  return [
    ['יש קוד קופון לאייהרב שעובד עכשיו?', current],
    ['איך יודעים שהקוד עובד בישראל?', 'כל קוד שאנחנו מפרסמים נבדק בעגלה עם משלוח לישראל לפני הפרסום.'],
    ['אפשר לשלב שני קודים?', 'בדרך כלל לא, אייהרב מאפשרת קוד קופון אחד בהזמנה.'],
    ['איפה מקבלים קודים חדשים ראשונים?', 'בערוץ הטלגרם שלנו t.me/Fullbodeals.'],
  ];
}

/**
 * Codes for the build-time snapshot: live rows when the read works, otherwise the committed snapshot
 * with a loud error. An empty read counts as a failure so the static page never ships "no code" by accident.
 */
export async function loadCouponRows(fetchRows: () => Promise<PromoRow[]>, snapshot: PromoRow[], logError: (msg: string) => void): Promise<PromoRow[]> {
  let reason: string;
  for (let attempt = 1; ; attempt++) {
    try {
      const rows = await fetchRows();
      if (Array.isArray(rows) && rows.length) return rows;
      reason = 'site_promo returned no rows';
    } catch (e) { reason = e instanceof Error ? e.message : String(e); }
    if (attempt >= 2) break;
  }
  logError(`[prerender] ERROR: COUPON CODES NOT READ FROM DATABASE (${reason}) - /iherb-coupon uses src/data/iherbCouponsSnapshot.json (${snapshot.length} codes). Refresh it with: bun scripts/snapshot-coupons.ts`);
  return snapshot;
}

export const couponFaqSchema = (faq: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

/** Static HTML body for the prerendered snapshot (mirrors the IherbCoupon page). */
export function couponPageHtml(rows: PromoRow[], now = Date.now()): string {
  const active = pickActivePromo(rows, now);
  const updated = couponLastUpdated(rows);
  const top = active
    ? `<aside data-iherb-dealbox><p><strong>${esc(active.headline)}</strong></p><p>קוד קופון: <strong dir="ltr">${esc(active.code)}</strong></p>`
      + (active.detail ? `<p>${esc(active.detail)}</p>` : '') + (active.status_note ? `<p>${esc(active.status_note)}</p>` : '')
      + `<p><a href="${esc(withCouponSubId(active.target_url))}" target="_blank" rel="${AFFILIATE_REL}">${COUPON_CTA_BUTTON}</a></p></aside>`
    : `<aside data-coupon-none><p>${COUPON_NO_ACTIVE}</p><p><a href="${TELEGRAM_CHANNEL_URL}" target="_blank" rel="noopener">${COUPON_TELEGRAM_BUTTON}</a></p></aside>`;
  const table = rows.length
    ? `<section><h2>${COUPON_HISTORY_TITLE}</h2><table><thead><tr>${COUPON_HISTORY_HEADERS.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>`
      + sortPromos(rows, now).map(r => `<tr><td dir="ltr">${esc(r.code)}</td><td>${esc(r.headline)}</td><td>${formatCouponDate(r.expires_at)}</td><td>${promoStatus(r, now)}</td></tr>`).join('')
      + `</tbody></table></section>`
    : '';
  return (updated ? `<p>${COUPON_UPDATED_LABEL} ${updated}</p>` : '') + top
    + `<section><h2>${COUPON_HOW_TITLE}</h2><ol>${COUPON_HOW_STEPS.map(s => `<li>${esc(s)}</li>`).join('')}</ol></section>`
    + `<section><h2>${COUPON_WHY_TITLE}</h2><ul>${COUPON_WHY_ITEMS.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>`
    + `<section><h2>${COUPON_SAVE_TITLE}</h2><ul><li>${COUPON_SAVE_PRICE} (${COUPON_SAVE_LINKS.map(l => `<a href="${l.href}">${l.label}</a>`).join(', ')})</li>${COUPON_SAVE_ITEMS.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>`
    + table
    + `<section><h2>${COUPON_FAQ_TITLE}</h2>${couponFaq(active).map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>`
    + `<p>${COUPON_DISCLOSURE}</p>`;
}
