import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { HERBALIFE_AD_WA_URL, DEALS_TELEGRAM_URL, isLandingPath } from '@/lib/landingPages';
import { classifyOutbound } from '@/lib/outboundClicks';

describe('ad landing pages', () => {
  it('telegram CTA is tracked as telegram_click', () => {
    expect(DEALS_TELEGRAM_URL).toBe('https://t.me/Fullbodeals');
    expect(classifyOutbound(DEALS_TELEGRAM_URL)).toBe('telegram_click');
  });
  it('whatsapp CTA has the prefilled ad text and is whatsapp_click', () => {
    expect(decodeURIComponent(HERBALIFE_AD_WA_URL.split('text=')[1])).toBe('היי נדב, הגעתי מהמודעה ואשמח להתייעץ על שגרת הרבלייף');
    expect(classifyOutbound(HERBALIFE_AD_WA_URL)).toBe('whatsapp_click');
  });
  it('recognises both landing paths', () => {
    expect(isLandingPath('/deals')).toBe(true);
    expect(isLandingPath('/herbalife/')).toBe(true);
    expect(isLandingPath('/blog/herbalife24-guide')).toBe(false);
  });
  it('is not in the sitemap or blog index', () => {
    const idx = readFileSync('supabase/functions/_shared/blog-index.json', 'utf8');
    expect(idx).not.toMatch(/"(\/)?(deals|herbalife)"/);
    for (const f of ['public/sitemap.xml']) {
      try { expect(readFileSync(f, 'utf8')).not.toMatch(/fullbody\.co\.il\/(deals|herbalife)</); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
    }
  });
});
