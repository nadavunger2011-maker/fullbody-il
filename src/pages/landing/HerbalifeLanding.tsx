import { Helmet } from 'react-helmet-async';
import heroImg from '@/assets/herbalife-hero.jpg';
import { HERBALIFE_AD_WA_URL, SHOP_URL, trackLead } from '@/lib/landingPages';

const cards = [
  ['☕ ארוחת בוקר בדקה', 'פורמולה 1: 9 גרם חלבון, 5 גרם סיבים ו-25 ויטמינים ומינרלים במנה'],
  ['💪 למתאמנים', 'H24 Rebuild Strength: 25 גרם חלבון, כל אצווה נבדקת לחומרים אסורים (Informed Sport)'],
  ['🤝 ליווי אישי', 'התאמה אישית ומענה לשאלות לאורך הדרך'],
];

function WaButton({ className = '' }: { className?: string }) {
  return (
    <a href={HERBALIFE_AD_WA_URL} target="_blank" rel="noopener" onClick={() => trackLead('herbalife_whatsapp')}
      className={`flex items-center justify-center gap-2 rounded-2xl bg-landing-wa px-8 py-5 text-xl font-extrabold text-landing-red-foreground shadow-landing transition-transform active:scale-[0.98] hover:brightness-110 ${className}`}>
      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.2 1.1Z"/></svg>
      לשיחה בוואטסאפ
    </a>
  );
}

export default function HerbalifeLanding() {
  return (
    <div dir="rtl" className="min-h-screen bg-background pb-28 text-landing-ink sm:pb-0">
      <Helmet>
        <title>שגרת תזונה אישית עם נדב | הרבלייף</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content="שיחת וואטסאפ קצרה עם נדב, מפיץ עצמאי של הרבלייף, לבניית שגרה אישית." />
      </Helmet>
      <header className="mx-auto max-w-2xl px-5 pt-6">
        <img src={heroImg} alt="שייק בוקר על משטח מטבח" width={1280} height={832} fetchPriority="high"
          className="aspect-[16/10] w-full rounded-3xl object-cover shadow-landing" />
        <h1 className="mt-7 text-4xl sm:text-5xl font-extrabold leading-tight">שגרת תזונה שמתאימה <span className="text-landing-red">בדיוק לך</span> – בשיחה אחת</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">אני נדב, מפיץ עצמאי של הרבלייף. נדבר 10 דקות, נבין מה המטרה שלך, ונבנה יחד שגרה עם פורמולה 1, חלבון או H24 למתאמנים.</p>
        <WaButton className="mt-7 w-full sm:w-auto sm:inline-flex" />
      </header>

      <main className="mx-auto max-w-2xl px-5">
        <section className="grid gap-4 py-10 sm:grid-cols-3">
          {cards.map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h2 className="text-lg font-bold">{t}</h2>
              <p className="mt-1 text-muted-foreground">{d}</p>
            </div>
          ))}
        </section>

        <section className="pb-10">
          <h2 className="mb-4 text-2xl font-extrabold">שאלות נפוצות</h2>
          <div className="space-y-3">
            <details className="rounded-2xl bg-muted p-4" open><summary className="cursor-pointer font-bold">יש התחייבות?</summary><p className="mt-2">לא, השיחה בחינם ובלי התחייבות.</p></details>
            <details className="rounded-2xl bg-muted p-4"><summary className="cursor-pointer font-bold">איך מזמינים?</summary><p className="mt-2">בוואטסאפ או <a href={SHOP_URL} target="_blank" rel="noopener" className="font-bold text-landing-red underline">בחנות שלנו</a>.</p></details>
            <details className="rounded-2xl bg-muted p-4"><summary className="cursor-pointer font-bold">המוצרים מקוריים?</summary><p className="mt-2">כן, אני מפיץ עצמאי מורשה של הרבלייף.</p></details>
          </div>
        </section>

        <section className="hidden pb-12 text-center sm:block"><WaButton className="inline-flex" /></section>
      </main>
      <footer className="border-t border-border px-5 py-6 text-center text-sm text-muted-foreground">
        נדב הוא מפיץ עצמאי של Herbalife. התוצאות משתנות מאדם לאדם. המוצרים אינם תרופה.
      </footer>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 backdrop-blur sm:hidden" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}>
        <WaButton className="w-full py-4" />
      </div>
    </div>
  );
}
