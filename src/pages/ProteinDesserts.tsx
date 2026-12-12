import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { BookOpen, Check } from 'lucide-react';
import CookbookSignupForm from '@/components/CookbookSignupForm';
import { COOKBOOK_AFFILIATE_DISCLOSURE } from '@/lib/business';
import { saveCookbookUnlock } from '@/lib/proteinCookbook';
import { DESSERT_HEADLINE, DESSERT_SUBTITLE, DESSERT_HERO_ID, dessertRecipes, cookbookPhoto } from '@/lib/proteinDesserts';
import { cookbookRecipes } from '@/data/proteinCookbook';
import './proteinCookbook.css';
import './proteinDesserts.css';

const heroRecipe = cookbookRecipes.find(r=>r.id===DESSERT_HERO_ID)!;

export default function ProteinDesserts() {
 const navigate=useNavigate();
 const success=()=>{saveCookbookUnlock();navigate('/protein-recipes/thanks',{state:{emailSent:false}});};
 const form=<CookbookSignupForm source="protein-desserts" label="שלחו לי את הספר בחינם" onSuccess={success}/>;
 return <main className="cookbook pds-page" dir="rtl"><Helmet><title>ספר מתכוני חלבון בחינם | FullBody</title><meta name="robots" content="noindex, nofollow"/><meta name="description" content={DESSERT_SUBTITLE}/></Helmet>
 <header className="pds-header"><span className="ckb-brand" dir="ltr">Full<span>Body</span></span><span><BookOpen size={16}/>ספר מתכונים בחינם</span></header>
 <section className="pds-hero"><div className="pds-intro"><div className="pds-cover"><img src={cookbookPhoto(heroRecipe.id)} alt={heroRecipe.title} width="960" height="720" {...{fetchpriority:'high'}}/><span>{heroRecipe.macros.kcal} קק״ל · {heroRecipe.macros.protein} ג' חלבון למנה</span></div><span className="ckb-eyebrow">משהו מתוק. בלי להסתבך.</span><h1>{DESSERT_HEADLINE}</h1><p>{DESSERT_SUBTITLE}</p></div>
 <div className="pds-form-panel"><h2>הספר הבא שלכם, בחינם</h2>{form}</div></section>
 <section className="pds-desserts"><span className="ckb-eyebrow">טעימה ממה שמחכה בפנים</span><h2>נראה כמו קינוח. זה באמת קינוח.</h2><p className="ckb-muted">ערכים משוערים למנה</p><div className="pds-tiles">{dessertRecipes.map(r=><article key={r.id}><img src={cookbookPhoto(r.id)} alt={r.title} loading="lazy" width="640" height="480"/><div><h3>{r.title}</h3><p>{r.macros.kcal} קק״ל · {r.macros.protein} ג' חלבון</p></div></article>)}</div></section>
 <section className="pds-benefits"><h2>לא רק קינוחים. ספר שלם למטבח.</h2><ul><li><Check/>15 מתכונים (שייקים, בוקר, נשנושים, קינוחים)</li><li><Check/>כמויות שמתעדכנות לפי מספר המנות</li><li><Check/>רשימת קניות עם קישורים למרכיבים באייהרב + קוד הנחה מתעדכן כשיש.</li></ul></section>
 <section className="pds-bottom"><BookOpen size={32}/><h2>המתכון הבא שלכם מחכה כאן</h2><p>משאירים מייל, וכל 15 המתכונים נפתחים מיד.</p>{form}</section>
 <footer className="ckb-footer"><p>{COOKBOOK_AFFILIATE_DISCLOSURE}</p><p>הערכים התזונתיים הם הערכה בלבד.</p><small>תמונות האוכל נוצרו באמצעות AI להמחשה.</small></footer></main>;
}