import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { TELEGRAM_CHANNEL_URL } from '@/lib/telegramChannel';
import { COUPON_PATH, COUPON_ALL_CODES_LABEL, withCouponSubId } from '@/lib/iherbCoupon';

interface Promo { code: string; headline: string; detail: string | null; target_url: string; sub_id: string }

export function useActivePromo() {
  return useQuery({
    queryKey: ['site_promo', 'active'],
    staleTime: 10 * 60 * 1000,
    queryFn: async (): Promise<Promo | null> => {
      const { data, error } = await supabase.from('site_promo')
        .select('code, headline, detail, target_url, sub_id')
        .eq('active', true).gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

/** Current iHerb deal: only an active, unexpired code (filtered in the query). `subId` re-attributes the link to the page showing it.
 *  Links are real anchors so the global outbound tracker records affiliate_click (subId1 in the URL). */
export default function IherbDealBox({ className = '', subId, hideAllCodesLink = false }: { className?: string; subId?: string; hideAllCodesLink?: boolean }) {
  const { data: promo } = useActivePromo();
  if (!promo) return null;
  const onClick = (_e: MouseEvent) => {
    navigator.clipboard?.writeText(promo.code).catch(() => undefined);
    toast.success('הקוד הועתק – הדביקו אותו בעגלה');
  };
  const link = { href: subId ? withCouponSubId(promo.target_url, subId) : promo.target_url, target: '_blank', rel: 'sponsored noopener', onClick, 'data-sub-id': subId ?? promo.sub_id };
  return (
    <aside data-iherb-dealbox dir="rtl" className={`not-prose my-8 rounded-xl border-2 border-primary/30 border-r-8 border-r-primary bg-card p-5 shadow-card sm:p-6 ${className}`}>
      <p className="text-lg font-black text-foreground sm:text-xl">{promo.headline}</p>
      <a {...link} aria-label={`העתקת הקוד ${promo.code} ומעבר לאייהרב`} className="mt-4 inline-block rounded-full border-2 border-dashed border-primary bg-primary/5 px-5 py-2 font-mono text-2xl font-black tracking-widest !text-primary !no-underline" dir="ltr">{promo.code}</a>
      {promo.detail && <p className="mt-3 text-sm text-muted-foreground">{promo.detail}</p>}
      <a {...link} className="mt-4 flex w-full items-center justify-center rounded-md bg-primary px-5 py-3 text-base font-bold !text-primary-foreground !no-underline hover:opacity-90 sm:w-auto sm:inline-flex">העתיקו את הקוד ועברו לאייהרב</a>
      <p className="mt-3 text-xs text-muted-foreground">קישור שותף: ייתכן שנקבל עמלה, בלי עלות נוספת עבורכם.</p>
      <a href={TELEGRAM_CHANNEL_URL} target="_blank" rel="noopener" className="mt-1 inline-block text-sm font-bold text-primary underline">עוד דילים בטלגרם</a>
      {!hideAllCodesLink && <Link to={COUPON_PATH} className="ms-4 mt-1 inline-block text-sm font-bold text-primary underline">{COUPON_ALL_CODES_LABEL}</Link>}
    </aside>
  );
}
