// Paid-ads landing pages (/deals, /herbalife). noindex; never in sitemap or blog-index.
export const META_PIXEL_ID = '898424022537875'; // already loaded in index.html; empty disables Lead
export const LANDING_PATHS = ['/deals', '/herbalife'] as const;
export const DEALS_TELEGRAM_URL = 'https://t.me/Fullbodeals';
export const HERBALIFE_AD_WA_TEXT = 'היי נדב, הגעתי מהמודעה ואשמח להתייעץ על שגרת הרבלייף';
export const HERBALIFE_AD_WA_URL = `https://wa.me/972542008578?text=${encodeURIComponent(HERBALIFE_AD_WA_TEXT)}`;
export const SHOP_URL = 'https://shop.fullbody.co.il';

export function isLandingPath(path: string) {
  return (LANDING_PATHS as readonly string[]).includes(path.replace(/\/$/, '') || '/');
}

/** Fire Meta Lead on a CTA click. Loads the pixel only if not already present. */
export function trackLead(contentName: string) {
  if (!META_PIXEL_ID || typeof window === 'undefined') return;
  const w = window as unknown as { fbq?: (...a: unknown[]) => void };
  if (!w.fbq) {
    /* eslint-disable */
    (function (f: any, b: Document, e: string, v: string) {
      if (f.fbq) return; const n: any = (f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); });
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      const t = b.createElement(e) as HTMLScriptElement; t.async = true; t.src = v; b.head.appendChild(t);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    w.fbq!('init', META_PIXEL_ID);
    w.fbq!('track', 'PageView');
  }
  w.fbq!('track', 'Lead', { content_name: contentName });
}
