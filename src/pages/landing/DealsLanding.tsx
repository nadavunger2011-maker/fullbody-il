import { Helmet } from 'react-helmet-async';
import heroImg from '@/assets/deals-hero.jpg';
import { DEALS_TELEGRAM_URL, trackLead } from '@/lib/landingPages';
import { useActivePromo } from '@/components/IherbDealBox';

const benefits = [
  ['✅ כל דיל נבדק', 'מאמתים כל קוד מול האתר לפני שמפרסמים'],
  ['💰 מחיר למנה', 'לא רק אחוזי הנחה – כמה זה באמת עולה'],
  ['📚 מדריכים מקצועיים', 'כל המלצה מבוססת על המדריכים שלנו באתר'],
];

function Cta() {
  return (
    <a href={DEALS_TELEGRAM_URL} target="_blank" rel="noopener" onClick={() => trackLead('telegram_deals')}
      className="block w-full sm:w-auto sm:inline-block text-center rounded-2xl bg-landing-red px-8 py-5 text-xl font-extrabold text-landing-red-foreground shadow-landing transition-transform active:scale-[0.98] hover:brightness-110">
      הצטרפו לערוץ בחינם
    </a>
  );
}

export default function DealsLanding() {
  const { data: promo } = useActivePromo();
  return (
    <div dir="rtl" className="min-h-screen bg-background text-landing-ink">
      <Helmet>
        <title>FullBody דילים | ערוץ טלגרם לדילים על תוספים</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content="ערוץ טלגרם עם דילים אמיתיים מאייהרב על חלבון, קריאטין וויטמינים." />
      </Helmet>
      <header className="relative overflow-hidden bg-landing-ink">
        <img src={heroImg} alt="שייקר, כף אבקה וטלפון על ספסל בחדר כושר" width={1280} height={832} fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-landing-ink via-landing-ink/60 to-transparent" />
        <div className="relative mx-auto max-w-2xl px-5 pt-14 pb-12 text-center">
          <span className="inline-block rounded-full bg-landing-red-foreground/95 px-4 py-1.5 text-sm font-bold text-landing-red">{promo ? `עכשיו בערוץ: ${promo.headline}` : 'קודי הנחה לאייהרב – קודם בערוץ'}</span>
          <h1 className="mt-6 text-4xl sm:text-5xl font-extrabold leading-tight text-landing-red-foreground">הדילים הכי שווים על תוספים – לפני כולם</h1>
          <p className="mt-4 text-lg text-landing-red-foreground/90 leading-relaxed">ערוץ טלגרם עם דילים אמיתיים מאייהרב על חלבון, קריאטין, ויטמינים ועוד. בלי ספאם, בלי קופונים מזויפים – רק מה שבדקנו.</p>
          <div className="mt-8"><Cta /></div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5">
        <section className="grid gap-4 py-10 sm:grid-cols-3">
          {benefits.map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h2 className="text-lg font-bold">{t}</h2>
              <p className="mt-1 text-muted-foreground">{d}</p>
            </div>
          ))}
        </section>

        <section className="pb-10">
          <h2 className="mb-4 text-center text-2xl font-extrabold">דוגמה מהערוץ</h2>
          <div className="rounded-3xl bg-landing-tg-bg p-4 sm:p-6">
            <div className="flex items-end gap-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-landing-red text-xs font-extrabold text-landing-red-foreground">FB</div>
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-card p-4 shadow-sm">
                <p className="text-sm font-bold text-landing-red">FullBody דילים</p>
                <p className="mt-1 font-bold">ברוכים הבאים ל-FullBody דילים 💪</p>
                <p className="mt-2">כאן תמצאו דילים והמלצות על תוספי תזונה ומוצרי כושר, בעיקר מ-iHerb.</p>
                <p className="mt-2 font-bold">הכללים שלנו:</p>
                <p className="mt-2 text-left text-xs text-muted-foreground">12:24 · 👁 צפיות</p>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-12 text-center">
          <p className="mb-4 text-lg font-bold">הקוד הבא יעלה קודם בערוץ</p>
          <Cta />
        </section>
      </main>
      <footer className="border-t border-border px-5 py-6 text-center text-sm text-muted-foreground">
        קישורי שותפים: ייתכן שנקבל עמלה על רכישות, בלי עלות נוספת עבורכם.
      </footer>
    </div>
  );
}
