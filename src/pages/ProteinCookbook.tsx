import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import * as Dialog from '@radix-ui/react-dialog';
import { BookOpen, Heart, ShoppingBasket, Search, Clock3, LockKeyhole, ArrowUpLeft, X, Minus, Plus, Printer, Check, ChefHat, ArrowLeft, Copy, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useActivePromo } from '@/components/IherbDealBox';
import { withCouponSubId, AFFILIATE_REL } from '@/lib/iherbCoupon';
import { COOKBOOK_AFFILIATE_DISCLOSURE } from '@/lib/business';
import { readCookbookList, cookbookIsUnlocked } from '@/lib/proteinCookbook';
import { cookbookRecipes, cookbookProducts, cookbookCategories, cookbookAffiliate, scaleIngredient, ingredientLabel, shoppingProducts, sortCookbookRecipes, type CookbookRecipe, type ProductKey } from '@/data/proteinCookbook';
import CookbookSignupForm from '@/components/CookbookSignupForm';
import './proteinCookbook.css';

const pointers = import.meta.glob<{default:{url:string}}>('../assets/cookbook/*.asset.json', {eager:true});
const photo = (id:string) => pointers[`../assets/cookbook/${id}.webp.asset.json`]?.default.url;
const FAV='fullbody-cookbook-favorites', LIST='fullbody-cookbook-list', UNLOCK='fullbody-cookbook-unlocked';
function useSavedList(key:string) {
 const [value,setValue]=useState(()=>readCookbookList(key));
 const toggle=(id:string)=>setValue(previous=>{const next=previous.includes(id)?previous.filter(v=>v!==id):[...previous,id];try{localStorage.setItem(key,JSON.stringify(next));}catch{toast.error('לא ניתן לשמור במכשיר הזה');}return next;});
 return [value,toggle] as const;
}
function Modal({open,onClose,title,children}:{open:boolean;onClose:()=>void;title:string;children:React.ReactNode}) {
 return <Dialog.Root open={open} onOpenChange={v=>!v&&onClose()}><Dialog.Portal><Dialog.Overlay className="ckb-overlay"/><Dialog.Content className="cookbook ckb-dialog" dir="rtl" aria-describedby={undefined}><Dialog.Title className="ckb-sr">{title}</Dialog.Title><Dialog.Close className="ckb-close" aria-label="סגירה"><X size={22}/></Dialog.Close>{children}</Dialog.Content></Dialog.Portal></Dialog.Root>;
}
function Coupon({subId='cookbook-list'}:{subId?:string}) {
 const {data:promo,isPending,isError}=useActivePromo();
 const [copied,setCopied]=useState(false);
 if(isPending)return <aside className="ckb-coupon" role="status">בודקים קוד פעיל…</aside>;
 if(isError)return <aside className="ckb-coupon"><Link to="/iherb-coupon">לא ניתן לבדוק כרגע קוד פעיל – כל הקודים שבדקנו <ArrowUpLeft size={14}/></Link></aside>;
 if(!promo)return <aside className="ckb-coupon"><Link to="/iherb-coupon">אין כרגע קוד פעיל – כל הקודים שבדקנו <ArrowUpLeft size={14}/></Link></aside>;
 return <aside className="ckb-coupon"><Sparkles size={17}/><span>{promo.headline}</span><strong dir="ltr">{promo.code}</strong><button onClick={async()=>{try{await navigator.clipboard.writeText(promo.code);setCopied(true);}catch{toast.error('לא ניתן להעתיק; אפשר לסמן את הקוד ידנית');}}} aria-label="העתקת קוד">{copied?<Check size={15}/>:<Copy size={15}/>}</button><a href={withCouponSubId(promo.target_url,subId)} target="_blank" rel={AFFILIATE_REL}>למימוש באייהרב <ArrowUpLeft size={14}/></a></aside>;
}
function ProductLink({product,id,label='למוצר באייהרב'}:{product:ProductKey;id:string;label?:string}) {return <a className="ckb-product-link" href={cookbookAffiliate(product,id)} rel={AFFILIATE_REL} target="_blank">{label}<ArrowUpLeft size={14}/></a>;}
function ProductCards({keys,id}:{keys:ProductKey[];id:string}) {return <div className="ckb-products">{keys.map(key=><article key={key}><span className="ckb-product-dot"><ShoppingBasket size={20}/></span><div><h4>{cookbookProducts[key].label}</h4><p dir="ltr" className="ckb-english">{cookbookProducts[key].name}</p><p>{cookbookProducts[key].why}</p><ProductLink product={key} id={id}/></div></article>)}</div>;}
function RecipeView({recipe,listed,onList}:{recipe:CookbookRecipe;listed:boolean;onList:()=>void}) {
 const [servings,setServings]=useState(recipe.baseServings);
 const [checked,setChecked]=useState<number[]>([]);
 const [step,setStep]=useState<number|null>(null);
 const keys=[...new Set(recipe.ingredients.flatMap(i=>i.product?[i.product]:[]))];
 return <article className="ckb-recipe-view"><img className="ckb-recipe-photo" src={photo(recipe.id)} alt={recipe.title} width="960" height="720"/><div className="ckb-recipe-body"><span className="ckb-eyebrow">{recipe.category} · {recipe.time}</span><h2>{recipe.title}</h2><div className="ckb-recipe-actions"><button className="ckb-button" onClick={onList}><ShoppingBasket size={17}/>{listed?'הסרה מהרשימה שלי':'הוספה לרשימה שלי'}</button><button className="ckb-icon" onClick={()=>window.print()} aria-label="הדפסת מתכון"><Printer size={20}/></button></div>
 <div className="ckb-servings"><div><strong>כמה מנות מכינים?</strong>{recipe.servingNote&&<small>{recipe.servingNote}</small>}</div><div className="ckb-stepper"><button aria-label="הפחתת מנות" disabled={servings<=1} onClick={()=>setServings(s=>s-1)}><Minus size={18}/></button><output aria-label="מספר מנות">{servings}</output><button aria-label="הוספת מנה" disabled={servings>=120} onClick={()=>setServings(s=>s+1)}><Plus size={18}/></button></div></div>
 <section><h3>מה מכינים על השיש</h3><p className="ckb-muted">נוגעים במרכיב כדי לסמן שהוא מוכן</p><ul className="ckb-ingredients">{recipe.ingredients.map((item,index)=><li key={index}><label className={checked.includes(index)?'ckb-checked':''}><input type="checkbox" checked={checked.includes(index)} onChange={()=>setChecked(s=>s.includes(index)?s.filter(v=>v!==index):[...s,index])}/><span>{ingredientLabel(scaleIngredient(item,servings,recipe.baseServings))}</span></label>{item.product&&<ProductLink product={item.product} id={recipe.id}/>}</li>)}</ul></section>
 <section><div className="ckb-section-heading"><h3>איך מכינים</h3><button className="ckb-link-button" onClick={()=>setStep(s=>s===null?0:null)}>{step===null?'מצב צעד־אחר־צעד':'הצגת כל השלבים'}</button></div>{step!==null&&<div className="ckb-step-mode"><span>שלב {step+1} מתוך {recipe.steps.length}</span><p>{recipe.steps[step]}</p><div><button onClick={()=>setStep(s=>Math.max(0,s!-1))} disabled={step===0}>הקודם</button><button className="ckb-button" onClick={()=>step===recipe.steps.length-1?setStep(null):setStep(s=>s!+1)}>{step===recipe.steps.length-1?'סיימנו!':'השלב הבא'}<ArrowLeft size={17}/></button></div></div>}<ol className={`ckb-steps ${step!==null?'ckb-hide-steps':''}`}>{recipe.steps.map((s,i)=><li key={i}><span>{i+1}</span><p>{s}</p></li>)}</ol><p className="ckb-base-note">הוראות ההכנה מתייחסות ל־{recipe.baseServings} מנות בסיס; הכמויות למעלה מותאמות לבחירה שלכם.</p></section>
 <aside className="ckb-tip"><ChefHat size={24}/><div><strong>הטיפ הקטן שעושה את ההבדל</strong><p>{recipe.tip}</p>{recipe.tipProduct&&<ProductLink product={recipe.tipProduct} id={recipe.id}/>}</div></aside>
 <section><h3>ערכים משוערים למנה</h3><table className="ckb-macros"><tbody><tr><th>קלוריות</th><td>{recipe.macros.kcal} קק״ל</td></tr><tr><th>חלבון</th><td>{recipe.macros.protein} ג'</td></tr><tr><th>פחמימות</th><td>{recipe.macros.carbs} ג'</td></tr><tr><th>שומן</th><td>{recipe.macros.fat} ג'</td></tr></tbody></table></section>
 <section className="ckb-no-print"><h3>מה צריך מאייהרב</h3><ProductCards keys={keys} id={recipe.id}/><Coupon subId={`cookbook-${recipe.id}`}/></section><footer className="ckb-footer">{COOKBOOK_AFFILIATE_DISCLOSURE}<br/>הערכים התזונתיים הם הערכה בלבד.</footer></div></article>;
}
function UnlockForm({onUnlock}:{onUnlock:()=>void}) {
 return <div className="ckb-unlock"><span className="ckb-unlock-icon"><BookOpen size={30}/></span><span className="ckb-eyebrow">עוד קצת השראה למטבח שלכם</span><h2>פתחו את כל 15 המתכונים בחינם</h2><p>משאירים מייל, וכל הספר נפתח כאן מיד. בלי תשלום.</p><CookbookSignupForm onSuccess={onUnlock}/></div>;
}
export default function ProteinCookbook() {
 const [params,setParams]=useSearchParams();
 const [favorites,toggleFavorite]=useSavedList(FAV),[list,toggleList]=useSavedList(LIST);
 const [unlocked,setUnlocked]=useState(cookbookIsUnlocked);
 const [gate,setGate]=useState(false),[shopping,setShopping]=useState(false);
 const category=params.get('category')||'הכול',search=params.get('q')||'',sort=params.get('sort')||'',onlyFavorites=params.get('favorites')==='1';
 const selected=cookbookRecipes.find(r=>r.id===params.get('recipe'));
 const update=(key:string,value:string)=>setParams(p=>{const next=new URLSearchParams(p);value?next.set(key,value):next.delete(key);return next;},{replace:true});
 const open=(r:CookbookRecipe)=>{update('recipe',r.id);if(!r.free&&!unlocked)setGate(true);};
 const close=()=>{setGate(false);update('recipe','');};
 const visible=sortCookbookRecipes(cookbookRecipes.filter(r=>(category==='הכול'||r.category===category)&&(!onlyFavorites||favorites.includes(r.id))&&`${r.title} ${r.category} ${r.tags.join(' ')}`.includes(search.trim())),sort);
 const accessible=selected&&(selected.free||unlocked);
 return <main className="cookbook ckb-page" dir="rtl"><Helmet><title>ספר מתכוני החלבון של FullBody</title><meta name="robots" content="noindex, nofollow"/></Helmet><header className="ckb-header"><span className="ckb-brand" dir="ltr">Full<span>Body</span><small>THE PROTEIN COOKBOOK</small></span><div><button className={onlyFavorites?'ckb-icon ckb-active':'ckb-icon'} aria-label="הצגת מועדפים" onClick={()=>update('favorites',onlyFavorites?'':'1')}><Heart size={21}/></button><button className="ckb-list-button" onClick={()=>setShopping(true)}><ShoppingBasket size={20}/><span>הרשימה שלי</span><b>{list.length}</b></button></div></header><Coupon/>
 <section className="ckb-hero"><div className="ckb-hero-copy"><span className="ckb-eyebrow"><span/>מהמטבח של FullBody, באהבה</span><h1>ספר מתכוני החלבון<br/>של <span dir="ltr">FullBody</span></h1><p>15 מתכונים עשירים בחלבון – פשוטים, טעימים ובלי סוכר מיותר</p><div className="ckb-hero-stats"><span><BookOpen size={17}/>15 מתכונים</span><i/><span>עד <strong>39</strong> ג' חלבון למנה</span></div><a className="ckb-button" href="#cookbook-recipes">מה מתחשק לכם להכין?<ArrowLeft size={18}/></a></div><div className="ckb-hero-image"><img src={photo('vanilla-pancakes')} alt="פנקייק חלבון וניל עם פירות יער" width="960" height="720" {...{ fetchpriority: 'high' }}/><span className="ckb-photo-note"><ChefHat size={19}/>מעט מרכיבים. הרבה טעם.</span></div></section>
 <section className="ckb-catalog" id="cookbook-recipes"><div className="ckb-section-heading"><div><span className="ckb-eyebrow">פותחים את הספר</span><h2>המתכון הבא שלכם</h2></div><span className="ckb-result-count">{visible.length} מתכונים</span></div><div className="ckb-filters"><div className="ckb-chips" role="group" aria-label="קטגוריות">{cookbookCategories.map(c=><button key={c} aria-pressed={category===c} className={category===c?'ckb-chip ckb-selected':'ckb-chip'} onClick={()=>update('category',c==='הכול'?'':c)}>{c}</button>)}</div><div className="ckb-search-row"><label className="ckb-search"><Search size={18}/><input aria-label="חיפוש מתכון" placeholder="איזה טעם מתחשק לכם?" value={search} onChange={e=>update('q',e.target.value)}/></label><select aria-label="מיון מתכונים" value={sort} onChange={e=>update('sort',e.target.value)}><option value="">סדר הספר</option><option value="protein">הכי הרבה חלבון</option></select></div></div>
 <div className="ckb-grid">{visible.map(r=>{const locked=!r.free&&!unlocked;return <article className="ckb-card" key={r.id}><div className="ckb-card-image"><button className="ckb-image-button" aria-label={`פתיחת ${r.title}`} onClick={()=>open(r)}><img className={locked?'ckb-photo-locked':''} src={photo(r.id)} alt={r.title} width="640" height="480" loading="lazy"/>{locked&&<span className="ckb-lock-badge"><LockKeyhole size={17}/>פתיחה בחינם במייל</span>}</button><button className={`ckb-heart ${favorites.includes(r.id)?'ckb-loved':''}`} aria-label={`מועדף: ${r.title}`} aria-pressed={favorites.includes(r.id)} onClick={()=>toggleFavorite(r.id)}><Heart size={18}/></button>{r.free&&<span className="ckb-free">מתכון פתוח</span>}</div><div className="ckb-card-body"><span className="ckb-eyebrow">{r.category}</span><h3><button onClick={()=>open(r)}>{r.title}</button></h3><div className="ckb-card-meta"><span className="ckb-protein">{r.macros.kcal} קק״ל · {r.macros.protein} ג' חלבון</span><span><Clock3 size={14}/>{r.time}</span></div><p className="ckb-estimate">ערכים משוערים למנה</p><button className="ckb-card-open" onClick={()=>open(r)}>{locked?'פתחו את כל 15 המתכונים בחינם':'למתכון המלא'}{locked?<LockKeyhole size={15}/>:<ArrowUpLeft size={17}/>}</button></div></article>;})}</div>{visible.length===0&&<p className="ckb-empty">לא נמצאו מתכונים. נסו טעם אחר או בחרו הכול.</p>}
 {!unlocked&&<aside className="ckb-banner"><BookOpen size={32}/><div><h3>המטבח שלכם, קצת יותר מעניין</h3><p>3 מתכונים פתוחים לכולם. עוד 12 מחכים לכם – בחינם.</p></div><button className="ckb-button" onClick={()=>setGate(true)}>פתחו את כל 15 המתכונים בחינם<ArrowLeft size={18}/></button></aside>}</section><footer className="ckb-footer"><span className="ckb-footer-brand" dir="ltr">FullBody</span><p>{COOKBOOK_AFFILIATE_DISCLOSURE}</p><p>הערכים התזונתיים הם הערכה בלבד.</p><small>תמונות האוכל נוצרו באמצעות AI להמחשה.</small></footer>
 <Modal open={Boolean(accessible)&&!gate} title={selected?.title||'מתכון'} onClose={close}>{accessible&&<RecipeView key={selected.id} recipe={selected} listed={list.includes(selected.id)} onList={()=>toggleList(selected.id)}/>}</Modal>
 <Modal open={gate||Boolean(selected&&!accessible)} title="פתחו את כל 15 המתכונים בחינם" onClose={close}><UnlockForm onUnlock={()=>{setUnlocked(true);try{localStorage.setItem(UNLOCK,'1');}catch{}setGate(false);toast.success('הספר נפתח – בתיאבון!');}}/></Modal>
 <Modal open={shopping} title="הרשימה שלי" onClose={()=>setShopping(false)}><div className="ckb-shopping"><span className="ckb-eyebrow">מהספר למטבח</span><h2>הרשימה שלי</h2><p className="ckb-muted">המוצרים מאייהרב לכל המתכונים שבחרתם, בלי כפילויות.</p><Coupon/>{list.length===0?<p className="ckb-empty">עוד אין מתכונים ברשימה. פתחו מתכון והוסיפו אותו כאן.</p>:<><div className="ckb-selected-recipes">{cookbookRecipes.filter(r=>list.includes(r.id)).map(r=><div key={r.id}><span>{r.title}</span><button aria-label={`הסרת ${r.title}`} onClick={()=>toggleList(r.id)}><X size={16}/></button></div>)}</div><h3>מה צריך מאייהרב</h3><ProductCards keys={shoppingProducts(list)} id="list"/></>}<p className="ckb-privacy">{COOKBOOK_AFFILIATE_DISCLOSURE}</p></div></Modal>
 </main>;
}
