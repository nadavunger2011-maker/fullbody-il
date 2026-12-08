import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AdminTelegramPopup from '@/components/admin/AdminTelegramPopup';

const selections = vi.hoisted(() => ({ values: [] as unknown[] }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => {
  let type = '';
  const query = {
    select: (field: string, options: unknown) => { selections.values.push([field, options]); return query; },
    eq: (_field: string, value: string) => { type = value; return query; },
    gte: () => Promise.resolve({ count: type === 'telegram_popup_view' ? 40 : 5, error: null }),
  };
  return query;
} } }));
afterEach(cleanup);
it('shows independent 7/30-day exact counts and rates, not confirmed memberships', async () => {
  render(<QueryClientProvider client={new QueryClient()}><AdminTelegramPopup /></QueryClientProvider>);
  expect(await screen.findByText('7 הימים האחרונים')).toBeVisible();
  expect(screen.getByText('30 הימים האחרונים')).toBeVisible();
  expect(screen.getAllByText('40')).toHaveLength(2);
  expect(screen.getAllByText('5')).toHaveLength(2);
  expect(screen.getAllByText('12.5%')).toHaveLength(2);
  expect(selections.values).toEqual(Array(4).fill(['id', { count: 'exact', head: true }]));
});