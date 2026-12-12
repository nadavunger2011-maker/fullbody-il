import { describe, it, expect } from 'vitest';
import { dessertRecipes, DESSERT_HERO_ID, DESSERT_SUBTITLE } from '@/lib/proteinDesserts';

describe('dessert funnel per-serving nutrition',()=>{
 it.each([
  ['mug-brownie',330,38],
  ['protein-ice-cream',285,29],
  ['cheesecake-cup',305,28],
  ['cookie-dough-cup',270,23],
 ])('uses approved per-serving figures for %s',(id,kcal,protein)=>{
  const recipe=dessertRecipes.find(r=>r.id===id);
  expect(recipe?.macros.kcal).toBe(kcal);
  expect(recipe?.macros.protein).toBe(protein);
 });
 it('leads with the mug brownie photo and tile without rounding any protein values',()=>{
  expect(dessertRecipes.map(r=>r.id)).toEqual(['mug-brownie','protein-ice-cream','cheesecake-cup','cookie-dough-cup']);
  expect(DESSERT_HERO_ID).toBe('mug-brownie');
  expect(DESSERT_SUBTITLE).toBe("בראוני בספל עם 38 ג' חלבון. גלידת שוקולד עם 29 ג'. 5 דקות, גם אם מעולם לא הכנתם קינוח.");
  expect(DESSERT_SUBTITLE).not.toContain('30');
 });
});
