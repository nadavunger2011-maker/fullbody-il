import { cookbookRecipes } from '@/data/proteinCookbook';

export const DESSERT_HEADLINE = 'קינוחים של שחיתות. מאקרו של מתאמנים.';
export const DESSERT_SUBTITLE = "בראוני עם 9 ג' חלבון ו-110 קלוריות לריבוע. גלידת שוקולד עם 29 ג' חלבון. מתכונים פשוטים – גם אם מעולם לא אפיתם.";
export const dessertRecipes = ['protein-brownies','protein-ice-cream','cheesecake-cup','cookie-dough-cup'].map(id=>cookbookRecipes.find(r=>r.id===id)!);
const pointers = import.meta.glob<{default:{url:string}}>('../assets/cookbook/*.asset.json', {eager:true});
export const cookbookPhoto = (id:string)=>pointers[`../assets/cookbook/${id}.webp.asset.json`]?.default.url;