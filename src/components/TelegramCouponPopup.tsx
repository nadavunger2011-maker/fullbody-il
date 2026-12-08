import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Send, X } from 'lucide-react';
import { useActivePromo } from './IherbDealBox';
import { useTimedDismiss } from '@/hooks/useTimedDismiss';
import { TELEGRAM_CHANNEL_URL } from '@/lib/telegramChannel';
import { trackEvent } from '@/lib/analytics';
import { allowsTelegramPopup, POPUP_DELAY_MS, POPUP_DISMISS_KEY, POPUP_JOINED_KEY, POPUP_SESSION_KEY, popupSuppressed, reachedPopupScroll } from '@/lib/telegramPopup';

export default function TelegramCouponPopup() {
  const { pathname } = useLocation();
  const [hidden, dismiss] = useTimedDismiss(POPUP_DISMISS_KEY);
  const [shown, setShown] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const sessionShown = useRef(false);
  const eligible = allowsTelegramPopup(pathname);
  const { data: promo } = useActivePromo();

  // Observe existing recipe dialogs without changing their state or their content.
  useEffect(() => {
    const update = () => setDialogOpen(!!document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]'));
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-state', 'role'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setShown(false);
    if (!eligible || hidden || sessionShown.current) return;
    let suppressed = false;
    try { suppressed = popupSuppressed(localStorage.getItem(POPUP_JOINED_KEY), sessionStorage.getItem(POPUP_SESSION_KEY), localStorage.getItem(POPUP_DISMISS_KEY)); } catch { /* memory fallback remains session-scoped */ }
    if (suppressed) return;
    let ready = false;
    const show = () => {
      if (!ready || sessionShown.current || document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]')) return;
      sessionShown.current = true;
      try { sessionStorage.setItem(POPUP_SESSION_KEY, '1'); } catch { /* unavailable storage */ }
      setShown(true);
      void trackEvent({ event_type: 'telegram_popup_view', page_path: pathname });
    };
    const scroll = () => {
      if (reachedPopupScroll(window.scrollY, document.documentElement.scrollHeight, window.innerHeight)) ready = true;
      show();
    };
    const timer = window.setTimeout(() => { ready = true; show(); }, POPUP_DELAY_MS);
    const observer = new MutationObserver(show);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-state'] });
    window.addEventListener('scroll', scroll, { passive: true });
    scroll();
    return () => { window.clearTimeout(timer); window.removeEventListener('scroll', scroll); observer.disconnect(); };
  }, [pathname, eligible, hidden]);

  const visible = shown && eligible && !hidden && !dialogOpen;
  useEffect(() => {
    if (visible) document.body.setAttribute('data-telegram-popup-visible', 'true');
    else document.body.removeAttribute('data-telegram-popup-visible');
    return () => document.body.removeAttribute('data-telegram-popup-visible');
  }, [visible]);

  const close = () => {
    void trackEvent({ event_type: 'telegram_popup_dismiss', page_path: pathname });
    dismiss();
    setShown(false);
  };
  if (!visible) return null;
  return <aside data-telegram-coupon-popup dir="rtl" aria-labelledby="telegram-popup-title" className="fixed inset-x-2 bottom-2 z-50 max-h-[45dvh] overflow-y-auto rounded-2xl border border-landing-red/20 border-t-4 border-t-landing-red bg-card p-4 text-foreground shadow-2xl animate-in slide-in-from-bottom-4 duration-300 motion-reduce:animate-none md:inset-x-auto md:bottom-6 md:left-6 md:w-[420px] md:max-h-[calc(100dvh-3rem)] md:p-6">
    <button type="button" aria-label="סגירת חלונית הטלגרם" onClick={close} className="absolute left-2 top-2 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"><X size={20} /></button>
    <span className="inline-block rounded-full bg-landing-red/10 px-3 py-1 text-xs font-bold text-landing-red">קופונים לאייהרב</span>
    <h2 id="telegram-popup-title" className="mt-3 pl-4 text-xl font-black leading-snug md:text-2xl">רוצים לקבל את קודי ההנחה של אייהרב ראשונים?</h2>
    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">בערוץ הטלגרם שלנו מתפרסם כל קוד חדש שבדקנו שעובד בישראל, יחד עם דילים וטיפים. בחינם, בלי ספאם.</p>
    {promo?.headline && <p className="mt-3 rounded-lg bg-landing-red/5 px-3 py-2 text-sm"><strong className="text-landing-red">עכשיו בערוץ: </strong>{promo.headline}</p>}
    <a data-telegram-popup-join href={TELEGRAM_CHANNEL_URL} target="_blank" rel="noopener" onClick={() => {
      try { localStorage.setItem(POPUP_JOINED_KEY, '1'); } catch { /* session fallback */ }
      setShown(false);
    }} className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-landing-red px-4 py-3 font-bold text-landing-red-foreground hover:opacity-90"><Send size={19} />הצטרפו לערוץ בחינם</a>
    <button type="button" onClick={close} className="mt-1 min-h-10 w-full text-sm text-muted-foreground hover:text-foreground">לא עכשיו</button>
  </aside>;
}