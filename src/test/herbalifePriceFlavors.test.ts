import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { GUIDE_POSTS } from '../data/guidePosts';
import { herbalifeArticleHtml, herbalifeWhatsAppCtaHtml } from '../lib/herbalifeWhatsApp';
import blogIndex from '../../supabase/functions/_shared/blog-index.json';

const slug = 'herbalife-price-flavors';
const post = GUIDE_POSTS.find(p => p.slug === slug)!;

describe('Herbalife price and flavor guide', () => {
  it('is indexed with a retained source, dated price snapshot and existing cover', () => {
    expect(blogIndex.indexed).toContain(slug);
    expect(post.date).toBe('2026-12-18');
    expect(post.updatedAt).toBe(post.date);
    expect(readFileSync(`scripts/content/herbalife-guides/${slug}.md`, 'utf8')).toContain('לא מחירון רשמי');
    expect(readFileSync(`public${post.image}`).length).toBeGreaterThan(0);
    expect(post.faq).toHaveLength(5);
  });
  it('gives personal WhatsApp priority without changing article content', () => {
    const card = herbalifeWhatsAppCtaHtml(slug, post.title);
    const html = herbalifeArticleHtml(post.content, slug, post.title);
    expect(html).toContain('https://wa.me/972542008578');
    expect(html.indexOf('https://wa.me/')).toBeLessThan(html.indexOf('או לרכישה ישירה בחנות'));
    expect(html.replace(card, '')).toBe(post.content);
  });
  it('keeps shop purchases external and attributed, with no affiliate destinations', () => {
    const links = [...post.content.matchAll(/<a href="(https:\/\/shop\.fullbody\.co\.il[^\"]+)"([^>]*)>/g)];
    expect(links).toHaveLength(3);
    for (const [, href, attrs] of links) {
      expect(href).toContain(`utm_campaign=${slug}`);
      expect(attrs).toBe(' rel="noopener"');
    }
    expect(post.content).not.toContain('iherb.pxf.io');
  });
});