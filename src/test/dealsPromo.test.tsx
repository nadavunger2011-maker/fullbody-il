import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DealsLanding from '@/pages/landing/DealsLanding';

const { useActivePromo, trackLead } = vi.hoisted(() => ({ useActivePromo: vi.fn(), trackLead: vi.fn() }));
vi.mock('@/components/IherbDealBox', () => ({ useActivePromo }));
vi.mock('@/lib/landingPages', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/landingPages')>(), trackLead,
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
});

describe('deals active promotion badge', () => {
  it('uses only the headline of the active unexpired query result, never its code', () => {
    useActivePromo.mockReturnValue({ data: { headline: 'מבצע חדש שנבדק בישראל', code: 'PRIVATECODE' } });
    render(<HelmetProvider><DealsLanding /></HelmetProvider>);
    expect(screen.getByText('עכשיו בערוץ: מבצע חדש שנבדק בישראל')).toBeInTheDocument();
    expect(screen.queryByText(/PRIVATECODE/)).not.toBeInTheDocument();
  });
  it('uses evergreen copy when the active unexpired query has no row', () => {
    useActivePromo.mockReturnValue({ data: null });
    render(<HelmetProvider><DealsLanding /></HelmetProvider>);
    expect(screen.getByText('קודי הנחה לאייהרב – קודם בערוץ')).toBeInTheDocument();
  });
  it('shows the sticky join bar only beyond 150px and removes it on return to the top', () => {
    useActivePromo.mockReturnValue({ data: null });
    render(<HelmetProvider><DealsLanding /></HelmetProvider>);
    const scrollTo = (value: number) => {
      Object.defineProperty(window, 'scrollY', { configurable: true, value });
      fireEvent.scroll(window);
    };
    scrollTo(150);
    expect(screen.queryByRole('complementary', { name: 'הצטרפות מהירה לטלגרם' })).not.toBeInTheDocument();
    scrollTo(151);
    expect(screen.getByRole('complementary', { name: 'הצטרפות מהירה לטלגרם' })).toBeInTheDocument();
    scrollTo(0);
    expect(screen.queryByRole('complementary', { name: 'הצטרפות מהירה לטלגרם' })).not.toBeInTheDocument();
  });
  it('tracks one telegram_deals Lead on each hero, final and sticky join click', () => {
    useActivePromo.mockReturnValue({ data: null });
    render(<HelmetProvider><DealsLanding /></HelmetProvider>);
    const name = 'הצטרפו לערוץ בטלגרם – בחינם';
    fireEvent.click(within(screen.getByRole('banner')).getByRole('link', { name }));
    fireEvent.click(within(screen.getByRole('region', { name: 'הקוד הבא יעלה קודם בערוץ' })).getByRole('link', { name }));
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 151 });
    fireEvent.scroll(window);
    const sticky = within(screen.getByRole('complementary', { name: 'הצטרפות מהירה לטלגרם' })).getByRole('link', { name });
    expect(sticky).toHaveAttribute('href', 'https://t.me/Fullbodeals');
    fireEvent.click(sticky);
    expect(trackLead.mock.calls).toEqual([['telegram_deals'], ['telegram_deals'], ['telegram_deals']]);
  });
});