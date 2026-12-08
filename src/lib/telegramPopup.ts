import { hasHerbalifeCta } from './herbalifeWhatsApp';
import { isDismissalActive } from './telegramChannel';

export const POPUP_DISMISS_KEY = 'fb_telegram_popup_dismissed';
export const POPUP_JOINED_KEY = 'fb_telegram_popup_joined';
export const POPUP_SESSION_KEY = 'fb_telegram_popup_shown';
export const POPUP_DELAY_MS = 12_000;

export function allowsTelegramPopup(path: string) {
  const normalized = path.replace(/\/+$/, '') || '/';
  if (['/deals', '/herbalife', '/iherb-coupon'].includes(normalized)) return false;
  if (/^\/(admin|sweets|nava|cart|checkout|products?|dashboard|carousel-studio)(\/|$)/.test(normalized)) return false;
  return !(normalized.startsWith('/blog/') && hasHerbalifeCta(normalized.slice(6)));
}

export function popupSuppressed(joined: string | null, session: string | null, dismissed: string | null, now = Date.now()) {
  return joined === '1' || session === '1' || isDismissalActive(dismissed, now);
}

export function reachedPopupScroll(scrollY: number, pageHeight: number, viewportHeight: number) {
  const scrollable = pageHeight - viewportHeight;
  return scrollable > 0 && scrollY / scrollable >= 0.4;
}

export function popupMetrics(views: number, clicks: number) {
  return { views, clicks, rate: views > 0 ? clicks / views * 100 : 0 };
}