import { X } from 'lucide-react';
import { TELEGRAM_CHANNEL_URL } from '@/lib/telegramChannel';
import { useTimedDismiss } from '@/hooks/useTimedDismiss';

/** Slim mobile-only bottom bar for guide pages. */
export default function TelegramStickyBar() {
  const [hidden, dismiss] = useTimedDismiss('fb_telegram_bar_dismissed');
  if (hidden) return null;
  return (
    <div data-telegram-bar className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] text-sm shadow-hover backdrop-blur md:hidden">
      <p className="flex-1 font-bold text-foreground">דילים על תוספים בטלגרם</p>
      <a href={TELEGRAM_CHANNEL_URL} target="_blank" rel="noopener" className="rounded-md bg-primary px-4 py-1.5 font-bold text-primary-foreground">הצטרפו</a>
      <button type="button" onClick={dismiss} aria-label="סגירה" className="text-muted-foreground"><X className="h-4 w-4" /></button>
    </div>
  );
}
