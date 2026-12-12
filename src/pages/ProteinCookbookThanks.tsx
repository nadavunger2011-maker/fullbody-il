import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowLeft } from 'lucide-react';
import { TELEGRAM_CHANNEL_URL } from '@/lib/telegramChannel';
import { COOKBOOK_AFFILIATE_DISCLOSURE } from '@/lib/business';
import { saveCookbookUnlock } from '@/lib/proteinCookbook';
import './proteinCookbook.css';
import './proteinDesserts.css';

export default function ProteinCookbookThanks() {
 return <main className="cookbook pds-thanks" dir="rtl"><Helmet><title>הספר שלכם מוכן | FullBody</title><meta name="robots" content="noindex, nofollow"/></Helmet><section><span className="ckb-brand" dir="ltr">Full<span>Body</span></span><div className="pds-book"><BookOpen size={48}/></div><h1>הספר שלכם מוכן 🎉</h1><p>15 מתכונים, כמויות שמתאימות לכם ורשימת קניות.<br/>נשאר רק לבחור מה מכינים קודם.</p><Link className="ckb-button" to="/protein-recipes?unlock=1" onClick={saveCookbookUnlock}>לפתיחת ספר המתכונים<ArrowLeft size={20}/></Link><p className="pds-telegram">רוצים גם קודי הנחה כשיש?<br/><a href={TELEGRAM_CHANNEL_URL} target="_blank" rel="noopener">אפשר להצטרף לערוץ הטלגרם</a></p></section><footer className="ckb-footer">{COOKBOOK_AFFILIATE_DISCLOSURE}<br/>הערכים התזונתיים הם הערכה בלבד.</footer></main>;
}