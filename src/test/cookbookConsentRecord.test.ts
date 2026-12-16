import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COOKBOOK_CONSENT } from '@/lib/proteinCookbook';

// The database trigger decides what consent wording is stored; it must match what the form shows.
describe('cookbook consent record', () => {
  it('stores exactly the consent wording shown next to the checkbox', () => {
    const dir = join(process.cwd(), 'drizzle/migrations');
    const latest = readdirSync(dir).filter(f => f.endsWith('.sql')).sort()
      .map(f => readFileSync(join(dir, f), 'utf8'))
      .filter(sql => /FUNCTION public\.validate_cookbook_subscriber/.test(sql)).pop();
    const stored = latest?.match(/NEW\.consent_text := '([^']*)'/)?.[1];
    expect(stored).toBe(COOKBOOK_CONSENT);
  });
});
