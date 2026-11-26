export const TELEGRAM_CHANNEL_URL = 'https://t.me/Fullbodeals';
export const TELEGRAM_CTA_TEXT = 'דילים אמיתיים על תוספים וחלבונים – הצטרפו לערוץ הטלגרם שלנו';
export const TELEGRAM_CTA_BUTTON = 'להצטרפות';
export const TELEGRAM_NAV_LABEL = 'דילים בטלגרם';

/** Dismissed Telegram prompts come back after this many days. */
export const TELEGRAM_DISMISS_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** True while a dismissal stored at `stored` (ms timestamp string; legacy '1' = expired) is still within the window. */
export function isDismissalActive(stored: string | null, now = Date.now()): boolean {
  const at = Number(stored);
  if (!stored || !Number.isFinite(at) || at < 1e12) return false;
  return now - at < TELEGRAM_DISMISS_DAYS * DAY_MS;
}

/** Blog posts that show the Telegram CTA: every post except those with the Herbalife WhatsApp CTA. */
export function showsTelegramCta(hasHerbalifeCta: boolean): boolean {
  return !hasHerbalifeCta;
}

/** Static HTML for the prerendered snapshot (mirrors TelegramChannelCta). */
export function telegramCtaHtml(): string {
  return `<aside data-telegram-cta><p>${TELEGRAM_CTA_TEXT} <a href="${TELEGRAM_CHANNEL_URL}" target="_blank" rel="noopener">${TELEGRAM_CTA_BUTTON}</a></p></aside>`;
}
