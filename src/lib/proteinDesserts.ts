import { cookbookRecipes } from '@/data/proteinCookbook';

export const DESSERT_HEADLINE = 'קינוחים של שחיתות. מאקרו של מתאמנים.';
export const DESSERT_SUBTITLE = "גלידת שוקולד עם 29 ג' חלבון. עוגת גבינה בכוס עם 28 ג' חלבון. מתכונים פשוטים – גם אם מעולם לא הכנתם קינוח.";
export const DESSERT_HERO_ID = 'protein-ice-cream';
export const dessertRecipes = ['protein-ice-cream','cheesecake-cup','cookie-dough-cup'].map(id=>cookbookRecipes.find(r=>r.id===id)!);
const pointers = import.meta.glob<{default:{url:string}}>('../assets/cookbook/*.asset.json', {eager:true});
export const cookbookPhoto = (id:string)=>pointers[`../assets/cookbook/${id}.webp.asset.json`]?.default.url;