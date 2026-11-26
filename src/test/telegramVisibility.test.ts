import { describe, it, expect } from 'vitest';
import { isDismissalActive, showsTelegramCta, TELEGRAM_DISMISS_DAYS } from '@/lib/telegramChannel';
import { classifyOutbound } from '@/lib/outboundClicks';
import { hasHerbalifeCta } from '@/lib/herbalifeWhatsApp';

const DAY = 86400000;
describe('telegram CTA dismissal', () => {
  it('re-shows after 7 days', () => {
    expect(TELEGRAM_DISMISS_DAYS).toBe(7);
    const now = Date.UTC(2026, 10, 26);
    expect(isDismissalActive(String(now - 6 * DAY), now)).toBe(true);
    expect(isDismissalActive(String(now - 7 * DAY), now)).toBe(false);
  });
  it('treats the old permanent "1" flag as expired', () => {
    expect(isDismissalActive('1')).toBe(false);
  });
});
describe('telegram CTA placement', () => {
  it('skips posts with the Herbalife WhatsApp CTA', () => {
    expect(showsTelegramCta(hasHerbalifeCta('formula1-meal-replacement-guide'))).toBe(false);
    expect(showsTelegramCta(hasHerbalifeCta('nutrient-density-performance'))).toBe(true);
  });
});
describe('deal box link', () => {
  it('is tracked as affiliate_click', () => {
    expect(classifyOutbound('https://iherb.pxf.io/c/3215306/1665867/19332?subId1=site-dealbox&u=https%3A%2F%2Fwww.iherb.com%2Fspecials')).toBe('affiliate_click');
  });
});
