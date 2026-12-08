import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TelegramCouponPopup from '@/components/TelegramCouponPopup';
import { trackEvent } from '@/lib/analytics';
import { HERBALIFE_CTA_SLUGS } from '@/lib/herbalifeWhatsApp';
import { allowsTelegramPopup, POPUP_DISMISS_KEY, POPUP_JOINED_KEY, POPUP_SESSION_KEY, popupMetrics, popupSuppressed, reachedPopupScroll } from '@/lib/telegramPopup';
import { classifyOutbound } from '@/lib/outboundClicks';

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('@/components/IherbDealBox', () => ({ useActivePromo: () => ({ data: { headline: 'מבצע חנוכה באייהרב: 15% הנחה', code: 'LIGHT2026' } }) }));

beforeEach(() => { vi.useFakeTimers(); vi.clearAllMocks(); localStorage.clear(); sessionStorage.clear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); document.body.removeAttribute('data-telegram-popup-visible'); });
const mount = (path = '/blog/creatine-guide') => render(<MemoryRouter initialEntries={[path]}><TelegramCouponPopup /></MemoryRouter>);
const tick = (ms = 12000) => act(() => { vi.advanceTimersByTime(ms); });

describe('Telegram popup rules', () => {
  for (const path of ['/deals', '/herbalife', '/iherb-coupon', ...HERBALIFE_CTA_SLUGS.map(slug => `/blog/${slug}`)]) {
    it(`never shows on ${path}`, () => { const view = mount(path); tick(); expect(view.queryByRole('link')).toBeNull(); expect(trackEvent).not.toHaveBeenCalled(); });
  }
  it('normalizes trailing slashes and excludes admin/shop paths', () => {
    for (const path of ['/deals/', '/herbalife/', '/iherb-coupon/', '/admin/dashboard', '/products/test', '/checkout']) expect(allowsTelegramPopup(path)).toBe(false);
    expect(allowsTelegramPopup('/')).toBe(true);
  });
  it('shows after exactly 12 seconds, records once, and displays only the headline', () => {
    const view = mount(); tick(11999); expect(view.queryByRole('link')).toBeNull(); tick(1);
    expect(view.getByText('מבצע חנוכה באייהרב: 15% הנחה')).toBeVisible();
    expect(view.queryByText('LIGHT2026')).toBeNull();
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith({ event_type: 'telegram_popup_view', page_path: '/blog/creatine-guide' });
    expect(document.body).toHaveAttribute('data-telegram-popup-visible', 'true');
    expect(sessionStorage.getItem(POPUP_SESSION_KEY)).toBe('1');
    tick(); expect(trackEvent).toHaveBeenCalledTimes(1);
  });
  it('shows at 40% scroll before the timer', () => {
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 3000 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 1000 });
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 799 });
    const view = mount(); fireEvent.scroll(window); expect(view.queryByRole('link')).toBeNull();
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 800 });
    fireEvent.scroll(window); expect(view.getByRole('link')).toBeVisible();
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });
  it('does not treat a non-scrollable page as 40% scrolled', () => { expect(reachedPopupScroll(0, 800, 800)).toBe(false); });
  for (const label of ['לא עכשיו', 'סגירת חלונית הטלגרם']) {
    it(`dismisses for seven days using ${label}`, () => {
      const view = mount(); tick(); fireEvent.click(view.getByRole('button', { name: label }));
      expect(view.queryByRole('link')).toBeNull();
      expect(localStorage.getItem(POPUP_DISMISS_KEY)).toBe(String(Date.now()));
      expect(trackEvent).toHaveBeenCalledWith({ event_type: 'telegram_popup_dismiss', page_path: '/blog/creatine-guide' });
      expect(document.body).not.toHaveAttribute('data-telegram-popup-visible');
    });
  }
  it('reappears after seven days but not before', () => {
    const now = Date.now();
    expect(popupSuppressed(null, null, String(now - 6 * 86400000), now)).toBe(true);
    expect(popupSuppressed(null, null, String(now - 7 * 86400000), now)).toBe(false);
  });
  it('shows at most once per session even on remount', () => {
    const view = mount(); tick(); view.unmount(); const next = mount('/blog'); tick(); expect(next.queryByRole('link')).toBeNull();
  });
  it('join prevents future appearances and leaves a real globally tracked anchor', () => {
    const view = mount(); tick(); const link = view.getByRole('link', { name: 'הצטרפו לערוץ בחינם' });
    expect(link).toHaveAttribute('data-telegram-popup-join');
    expect(link).toHaveAttribute('target', '_blank');
    expect(classifyOutbound(link.getAttribute('href')!)).toBe('telegram_click');
    fireEvent.click(link); expect(localStorage.getItem(POPUP_JOINED_KEY)).toBe('1');
    view.unmount(); sessionStorage.clear(); const next = mount(); tick(); expect(next.queryByRole('link')).toBeNull();
  });
  it('waits for an open recipe dialog to close before displaying and counting', async () => {
    const dialog = document.createElement('div'); dialog.setAttribute('role', 'dialog'); dialog.setAttribute('data-state', 'open'); document.body.append(dialog);
    const view = mount('/recipes'); tick(); expect(view.queryByRole('link')).toBeNull(); expect(trackEvent).not.toHaveBeenCalled();
    await act(async () => { dialog.remove(); });
    expect(view.getByRole('link')).toBeVisible(); expect(trackEvent).toHaveBeenCalledTimes(1);
  });
  it('does not show for a recent dismissal or prior join in a new session', () => {
    localStorage.setItem(POPUP_DISMISS_KEY, String(Date.now())); const view = mount(); tick(); expect(view.queryByRole('link')).toBeNull();
    expect(popupSuppressed('1', null, null)).toBe(true);
  });
  it('calculates admin click rate from popup clicks only, including zero views', () => {
    expect(popupMetrics(40, 5)).toEqual({ views: 40, clicks: 5, rate: 12.5 });
    expect(popupMetrics(0, 0).rate).toBe(0);
  });
});