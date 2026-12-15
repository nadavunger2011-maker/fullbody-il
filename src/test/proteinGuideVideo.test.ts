import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUIDE_POSTS } from '../data/guidePosts';
import { prerenderPlugin } from '../../scripts/prerender-plugin';

const slug = 'best-protein-powder-iherb';
const video = {
  name: 'איזו אבקת חלבון הכי משתלמת באייהרב? השוואה של 6 אבקות',
  description: 'צפייה בהשוואה של 6 אבקות חלבון באייהרב: מחיר, חלבון למנה ומחיר ל-100 גרם חלבון.',
  thumbnailUrl: 'https://i.ytimg.com/vi/LbQKk4GqpYw/hqdefault.jpg',
  uploadDate: '2026-12-15',
  embedUrl: 'https://www.youtube-nocookie.com/embed/LbQKk4GqpYw',
  contentUrl: 'https://www.youtube.com/watch?v=LbQKk4GqpYw',
  duration: 'PT2M37S',
};

function getPost() {
  const post = GUIDE_POSTS.find((candidate) => candidate.slug === slug);
  if (!post) throw new Error(`Missing ${slug}`);
  return post;
}

describe('protein comparison guide video', () => {
  it('keeps the approved embed directive and exact VideoObject metadata in generated data', () => {
    const source = readFileSync('scripts/content/protein-guides/best-protein-powder-iherb.md', 'utf8');
    expect(source).toContain('[[YOUTUBE:LbQKk4GqpYw]]');
    expect(getPost().video).toEqual(video);
    expect(GUIDE_POSTS.filter((post) => post.video).map((post) => post.slug)).toEqual([slug]);
  });

  it('places one responsive lazy iframe after the comparison intro and before the unchanged table', () => {
    const doc = new DOMParser().parseFromString(getPost().content, 'text/html');
    const heading = [...doc.querySelectorAll('h2')].find((element) => element.textContent === 'טבלת השוואה');
    const intro = heading?.nextElementSibling;
    const figure = intro?.nextElementSibling;
    const table = figure?.nextElementSibling;

    expect(intro?.tagName).toBe('P');
    expect(figure?.tagName).toBe('FIGURE');
    expect(table?.querySelectorAll('tbody tr')).toHaveLength(6);
    const iframe = figure?.querySelector('iframe');
    expect(iframe?.getAttribute('src')).toBe(video.embedUrl);
    expect(iframe?.getAttribute('title')).toBe(video.name);
    expect(iframe?.getAttribute('loading')).toBe('lazy');
    expect(iframe?.hasAttribute('allowfullscreen')).toBe(true);
    expect(iframe?.parentElement?.getAttribute('style')).toContain('aspect-ratio:16/9');
    expect(iframe?.getAttribute('style')).toContain('width:100%');
    expect(iframe?.getAttribute('style')).toContain('height:100%');
    expect(figure?.querySelector('figcaption')?.textContent).toBe('צפו בהשוואה בווידאו (2:37)');
  });

  it('writes the iframe and VideoObject JSON-LD into the build-time prerender', async () => {
    const out = mkdtempSync(join(tmpdir(), 'protein-guide-video-'));
    try {
      writeFileSync(join(out, 'index.html'), '<html lang="he"><head></head><body><div id="root"></div></body></html>');
      const plugin = prerenderPlugin();
      const configure = plugin.configResolved;
      const close = plugin.closeBundle;
      if (typeof configure !== 'function' || typeof close !== 'function') throw new Error('Prerender hooks unavailable');
      await configure.call(null as never, { build: { outDir: out } } as never);
      await close.call(null as never);

      const rendered = readFileSync(join(out, 'blog', slug, 'index.html'), 'utf8');
      const doc = new DOMParser().parseFromString(rendered, 'text/html');
      expect(doc.querySelector(`iframe[src="${video.embedUrl}"]`)).not.toBeNull();
      expect(rendered).toContain(getPost().content);
      const schemas = [...doc.querySelectorAll('script[type="application/ld+json"]')]
        .map((script) => JSON.parse(script.textContent || '{}'));
      const videoSchemas = schemas.filter((schema) => schema['@type'] === 'VideoObject');
      expect(videoSchemas).toHaveLength(1);
      expect(videoSchemas[0]).toEqual({ '@context': 'https://schema.org', '@type': 'VideoObject', ...video });
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }, 30000);
});
