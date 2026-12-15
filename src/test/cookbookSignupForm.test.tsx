import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CookbookSignupForm from '@/components/CookbookSignupForm';
import { COOKBOOK_CONSENT } from '@/lib/proteinCookbook';

const { insert, invoke } = vi.hoisted(() => ({
  insert: vi.fn().mockResolvedValue({ error: null }),
  invoke: vi.fn().mockResolvedValue({ data: null, error: null }),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn(() => ({ insert })), functions: { invoke } } }));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const renderForm = () => render(
  <MemoryRouter>
    <QueryClientProvider client={new QueryClient()}>
      <CookbookSignupForm onSuccess={() => undefined} />
    </QueryClientProvider>
  </MemoryRouter>,
);

describe('cookbook signup consent checkbox', () => {
  it('shows the approved consent copy inside a highlighted box, unchecked by default', () => {
    expect(COOKBOOK_CONSENT).toBe('כן! שלחו לי למייל עוד מתכוני חלבון, טיפים ודילים על מוצרים (דיוור שיווקי – אפשר להסיר בקליק)');
    renderForm();
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();
    expect(screen.getByText(COOKBOOK_CONSENT)).toBeInTheDocument();
    expect(checkbox.closest('.ckb-consent-box')).not.toBeNull();
    expect(checkbox.closest('label')).not.toBeNull();
  });
});
