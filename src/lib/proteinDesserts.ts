import { cookbookRecipes } from '@/data/proteinCookbook';

export const DESSERT_HEADLINE = 'קינוחים של שחיתות. מאקרו של מתאמנים.';
export const DESSERT_SUBTITLE = "בראוני בספל עם 38 ג' חלבון. גלידת שוקולד עם 29 ג'. 5 דקות, גם אם מעולם לא הכנתם קינוח.";
export const DESSERT_HERO_ID = 'mug-brownie';
export const dessertRecipes = ['mug-brownie','protein-ice-cream','cheesecake-cup','cookie-dough-cup'].map(id=>cookbookRecipes.find(r=>r.id===id)!);
const pointers = import.meta.glob<{default:{url:string}}>('../assets/cookbook/*.asset.json', {eager:true});
export const cookbookPhoto = (id:string)=>pointers[`../assets/cookbook/${id}.webp.asset.json`]?.default.url;