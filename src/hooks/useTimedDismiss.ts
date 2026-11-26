import { useEffect, useState } from 'react';
import { isDismissalActive } from '@/lib/telegramChannel';

/** Dismissal stored as a timestamp in localStorage; re-shows after TELEGRAM_DISMISS_DAYS. */
export function useTimedDismiss(key: string) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => { try { setHidden(isDismissalActive(localStorage.getItem(key))); } catch { /* ignore */ } }, [key]);
  const dismiss = () => { setHidden(true); try { localStorage.setItem(key, String(Date.now())); } catch { /* ignore */ } };
  return [hidden, dismiss] as const;
}
