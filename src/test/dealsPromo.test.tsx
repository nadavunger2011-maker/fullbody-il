import { cleanup, render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DealsLanding from '@/pages/landing/DealsLanding';

const { useActivePromo } = vi.hoisted(() => ({ useActivePromo: vi.fn() }));
vi.mock('@/components/IherbDealBox', () => ({ useActivePromo }));
afterEach(cleanup);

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
});