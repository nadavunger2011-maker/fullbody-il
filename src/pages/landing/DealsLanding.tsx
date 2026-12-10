import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import heroSmall from '@/assets/deals-hero-480.asset.json';
import heroLarge from '@/assets/deals-hero-960.asset.json';
import { DEALS_TELEGRAM_URL, trackLead } from '@/lib/landingPages';
import { useActivePromo } from '@/components/IherbDealBox';

const steps = [
  'לוחצים על הכפתור',
  'בטלגרם לוחצים "הצטרפות" (Join)',
  'כשעולה קוד חדש – מקבלים התראה, מעתיקים ומדביקים בעמוד התשלום.',
];
const faqs = [
  ['זה עולה כסף?', 'לא. הערוץ חינמי.'],
  ['כמה הודעות תשלחו?', 'רק כשיש קוד או דיל ששווה – בדרך כלל כמה פעמים בשבוע.'],
  ['אין לי טלגרם', 'הכפתור יפתח את ההורדה מהחנות, ההתקנה לוקחת דקה.'],
];

function Cta() {
  return (
    <a href={DEALS_TELEGRAM_URL} target="_blank" rel="noopener" onClick={() => trackLead('telegram_deals')}
      className="flex min-h-16 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--deals-telegram)] px-3 py-4 text-center text-lg font-extrabold leading-snug text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--deals-telegram)] sm:px-6 sm:text-xl">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="currentColor">
        <path d="M21.4 3.5 18.2 20c-.24 1.17-.88 1.45-1.78.9l-4.88-3.6-2.35 2.26c-.26.26-.48.48-.99.48l.35-4.97 9.05-8.18c.39-.35-.09-.55-.6-.2L5.81 13.73.99 12.22c-1.05-.33-1.07-1.05.22-1.55L20.06 3.4c.87-.32 1.64.2 1.34.1Z" />
      </svg>
      <span>הצטרפו לערוץ בטלגרם – בחינם</span>
    </a>
  );
}

export default function DealsLanding() {
  const { data: promo } = useActivePromo();
  const [showSticky, setShowSticky] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowSticky(window.scrollY > 150);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div dir="rtl" className="min-h-screen bg-background text-landing-ink" style={{ '--deals-telegram': '#229ED9' } as React.CSSProperties}>
      <Helmet>
        <title>FullBody דילים | ערוץ טלגרם לדילים על תוספים</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content="ערוץ טלגרם עם דילים אמיתיים מאייהרב על חלבון, קריאטין וויטמינים." />
      </Helmet>
      <header className="relative overflow-hidden bg-landing-ink">
        <img src={heroLarge.url} srcSet={`${heroSmall.url} 480w, ${heroLarge.url} 960w`} sizes="100vw"
          alt="שייקר, כף אבקה וטלפון על ספסל בחדר כושר" width={960} height={624} {...{ fetchpriority: 'high' }} decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-landing-ink via-landing-ink/70 to-landing-ink/20" />
        <div className="relative mx-auto max-w-2xl px-5 pb-8 pt-8 text-center sm:py-14">
          <span className="inline-block rounded-full bg-landing-red-foreground/95 px-4 py-1.5 text-sm font-bold text-landing-red">{promo ? `עכשיו בערוץ: ${promo.headline}` : 'קודי הנחה לאייהרב – קודם בערוץ'}</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight text-landing-red-foreground sm:text-5xl">הקוד הבא יעלה קודם לערוץ</h1>
          <p className="mt-4 text-base leading-relaxed text-landing-red-foreground/90 sm:text-lg">קודי הנחה לתוספים וחלבונים שבדקנו שעובדים במשלוח לישראל – עולים לערוץ הטלגרם שלנו לפני כולם. חינם, בלי ספאם.</p>
          <div className="mt-6"><Cta /></div>
          <p className="mt-3 text-xs text-landing-red-foreground/80 sm:text-sm">פותח את אפליקציית טלגרם · יוצאים בלחיצה</p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5">
        <section className="py-8 sm:py-10" aria-labelledby="deals-steps">
          <h2 id="deals-steps" className="mb-5 text-center text-2xl font-extrabold">איך זה עובד</h2>
          <ol className="space-y-4">
            {steps.map((step, index) => (
              <li key={step} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-landing-tg-bg font-extrabold">{index + 1}</span>
                <p className="text-base font-medium leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="pb-8" aria-labelledby="deals-last-code">
          <h2 id="deals-last-code" className="mb-4 text-center text-xl font-extrabold sm:text-2xl">הקוד האחרון שעלה בערוץ (כבר פג)</h2>
          <div className="rounded-3xl bg-landing-tg-bg p-4 sm:p-6">
            <div className="rounded-2xl rounded-br-sm bg-card p-5 shadow-sm">
              <p className="text-sm font-bold text-landing-red">FullBody דילים</p>
              <p className="mt-3 text-lg font-bold leading-relaxed">🏷️ 15% הנחה על כל ההזמנה · תקף 24 שעות בלבד · משלוח לישראל</p>
              <p className="mt-4 inline-block rounded-lg bg-muted px-3 py-2 font-bold text-muted-foreground"><s>LIGHT2026 – פג תוקף</s></p>
            </div>
            <p className="mt-4 text-center font-bold leading-relaxed">מי שהיה בערוץ – הזמין בהנחה. הקוד הבא בדרך.</p>
          </div>
        </section>

        <section className="pb-8" aria-labelledby="deals-faq">
          <h2 id="deals-faq" className="mb-4 text-center text-2xl font-extrabold">שאלות נפוצות</h2>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card px-4">
            {faqs.map(([question, answer]) => (
              <details key={question} className="group py-4">
                <summary className="cursor-pointer text-base font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">{question}</summary>
                <p className="mt-3 leading-relaxed text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mb-8 rounded-3xl bg-landing-ink p-5 text-center sm:p-8" aria-labelledby="deals-final">
          <h2 id="deals-final" className="mb-5 text-2xl font-extrabold text-white">הקוד הבא יעלה קודם בערוץ</h2>
          <Cta />
        </section>
      </main>
      <footer className="border-t border-border px-5 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] text-center text-sm text-muted-foreground sm:pb-6">
        קישורי שותפים: ייתכן שנקבל עמלה על רכישות, בלי עלות נוספת עבורכם.
      </footer>
      {showSticky && (
        <aside aria-label="הצטרפות מהירה לטלגרם" className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-lg backdrop-blur-sm sm:hidden">
          <Cta />
        </aside>
      )}
    </div>
  );
}
