import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import ContentHeader from '@/components/ContentHeader';
import ProFooter from '@/components/ProFooter';
import IherbDealBox from '@/components/IherbDealBox';
import { TELEGRAM_CHANNEL_URL } from '@/lib/telegramChannel';
import {
  type PromoRow, COUPON_SELECT, COUPON_TITLE, COUPON_DESCRIPTION, COUPON_H1, COUPON_UPDATED_LABEL, COUPON_NO_ACTIVE,
  COUPON_TELEGRAM_BUTTON, COUPON_DISCLOSURE, COUPON_HOW_TITLE, COUPON_HOW_STEPS, COUPON_WHY_TITLE, COUPON_WHY_ITEMS,
  COUPON_SAVE_TITLE, COUPON_SAVE_PRICE, COUPON_SAVE_LINKS, COUPON_SAVE_ITEMS, COUPON_HISTORY_TITLE, COUPON_HISTORY_HEADERS,
  COUPON_FAQ_TITLE, COUPON_SUB_ID, AFFILIATE_REL, pickActivePromo, sortPromos, promoStatus, formatCouponDate,
  couponLastUpdated, couponFaq, couponFaqSchema, withCouponSubId,
} from '@/lib/iherbCoupon';

const URL_CANONICAL = 'https://fullbody.co.il/iherb-coupon';
const h2 = 'mt-12 text-2xl font-black text-foreground';

export default function IherbCoupon() {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ['site_promo', 'all'],
    staleTime: 10 * 60 * 1000,
    queryFn: async (): Promise<PromoRow[]> => {
      const { data, error } = await supabase.from('site_promo').select(COUPON_SELECT);
      if (error) throw error;
      return data ?? [];
    },
  });
  const active = pickActivePromo(rows);
  const updated = couponLastUpdated(rows);
  const faq = couponFaq(active);
  const copy = (code: string) => () => {
    navigator.clipboard?.writeText(code).catch(() => undefined);
    toast.success('הקוד הועתק – הדביקו אותו בעגלה');
  };

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>{COUPON_TITLE}</title><meta name="description" content={COUPON_DESCRIPTION} /><link rel="canonical" href={URL_CANONICAL} />
        <meta property="og:title" content={COUPON_TITLE} /><meta property="og:description" content={COUPON_DESCRIPTION} /><meta property="og:type" content="website" /><meta property="og:url" content={URL_CANONICAL} />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content={COUPON_TITLE} /><meta name="twitter:description" content={COUPON_DESCRIPTION} />
        {!isLoading && <script type="application/ld+json">{JSON.stringify(couponFaqSchema(faq))}</script>}
      </Helmet>
      <ContentHeader />
      <main className="container mx-auto max-w-3xl px-4 py-10 md:py-14">
        <h1 className="text-3xl font-black leading-tight md:text-5xl">{COUPON_H1}</h1>
        {updated && <p className="mt-3 text-sm text-muted-foreground">{COUPON_UPDATED_LABEL} {updated}</p>}

        {active ? (
          <>
            <IherbDealBox subId={COUPON_SUB_ID} hideAllCodesLink />
            {active.status_note && <p className="-mt-4 text-sm font-bold text-foreground">✓ {active.status_note}</p>}
          </>
        ) : !isLoading && (
          <aside data-coupon-none className="my-8 rounded-xl border-2 border-border bg-card p-5 shadow-card sm:p-6">
            <p className="text-lg font-bold">{COUPON_NO_ACTIVE}</p>
            <a href={TELEGRAM_CHANNEL_URL} target="_blank" rel="noopener" className="mt-4 inline-flex items-center justify-center rounded-md bg-primary px-5 py-3 font-bold text-primary-foreground hover:opacity-90">{COUPON_TELEGRAM_BUTTON}</a>
          </aside>
        )}

        <section>
          <h2 className={h2}>{COUPON_HOW_TITLE}</h2>
          <ol className="mt-4 space-y-3">
            {COUPON_HOW_STEPS.map((step, i) => (
              <li key={step} className="flex items-start gap-3 leading-relaxed">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-black text-primary-foreground">{i + 1}</span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className={h2}>{COUPON_WHY_TITLE}</h2>
          <ul className="mt-4 list-disc space-y-2 ps-6 leading-relaxed">{COUPON_WHY_ITEMS.map(item => <li key={item}>{item}</li>)}</ul>
        </section>

        <section>
          <h2 className={h2}>{COUPON_SAVE_TITLE}</h2>
          <ul className="mt-4 list-disc space-y-2 ps-6 leading-relaxed">
            <li>{COUPON_SAVE_PRICE} ({COUPON_SAVE_LINKS.map((l, i) => <span key={l.href}>{i > 0 && ', '}<Link to={l.href} className="font-bold text-primary underline">{l.label}</Link></span>)})</li>
            {COUPON_SAVE_ITEMS.map(item => <li key={item}>{item}</li>)}
          </ul>
        </section>

        {rows.length > 0 && (
          <section>
            <h2 className={h2}>{COUPON_HISTORY_TITLE}</h2>
            <div className="mt-4 overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[30rem] text-sm">
                <thead className="bg-secondary"><tr>{COUPON_HISTORY_HEADERS.map(h => <th key={h} className="p-3 text-start font-bold">{h}</th>)}</tr></thead>
                <tbody>
                  {sortPromos(rows).map(r => {
                    const status = promoStatus(r);
                    const live = status === 'פעיל';
                    return (
                      <tr key={r.code} className="border-t border-border">
                        <td className="p-3">
                          <span dir="ltr" className={`font-mono font-bold ${live ? 'text-foreground' : 'text-muted-foreground line-through'}`}>{r.code}</span>
                          {live && <a href={withCouponSubId(r.target_url)} target="_blank" rel={AFFILIATE_REL} onClick={copy(r.code)} data-sub-id={COUPON_SUB_ID} className="ms-3 inline-block rounded-md bg-primary px-3 py-1 text-xs font-bold text-primary-foreground hover:opacity-90">לאייהרב</a>}
                        </td>
                        <td className="p-3">{r.headline}</td>
                        <td className="p-3 whitespace-nowrap">{formatCouponDate(r.expires_at)}</td>
                        <td className={`p-3 font-bold ${live ? 'text-primary' : 'text-muted-foreground'}`}>{status}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section>
          <h2 className={h2}>{COUPON_FAQ_TITLE}</h2>
          <div className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
            {faq.map(([q, a]) => <div key={q} className="p-5"><h3 className="text-lg font-bold">{q}</h3><p className="mt-2 leading-relaxed text-muted-foreground">{a}</p></div>)}
          </div>
        </section>

        <p className="mt-10 text-sm text-muted-foreground">{COUPON_DISCLOSURE}</p>
      </main>
      <ProFooter />
    </div>
  );
}
