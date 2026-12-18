import { describe, expect, it } from 'vitest';
import batch from '../../scripts/social/revival-2026-12-18.json';
import { isGuidePost, israelSlot } from '../../supabase/functions/instagram-daily-post/policy';

describe('Approved Telegram and Instagram revival batch', () => {
  it('features the cookbook exactly once in the seven-day Telegram batch', () => {
    expect(batch.telegram).toHaveLength(7);
    expect(batch.telegram.filter(post => post.kind === 'cookbook')).toHaveLength(1);
    expect(batch.telegram.filter(post => ['coupon', 'deal'].includes(post.kind))).toHaveLength(5);
  });
  it('keeps Instagram posts eligible and limited to one per Israel day', () => {
    expect(new Set(batch.instagram.map(post => post.day)).size).toBe(batch.instagram.length);
    for (const post of batch.instagram) {
      expect(isGuidePost({ id: post.slug, title: post.title, caption: post.caption })).toBe(true);
      expect(israelSlot(new Date(`${post.day}T18:00:00Z`))).toEqual({ date: post.day, allowed: true });
    }
  });
});