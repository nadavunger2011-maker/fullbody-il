import { describe, it, expect } from 'vitest';
import { dessertRecipes, DESSERT_HERO_ID, DESSERT_SUBTITLE } from '@/lib/proteinDesserts';

describe('dessert funnel per-serving nutrition',()=>{
 it.each([
  ['protein-ice-cream',285,29],
  ['cheesecake-cup',305,28],
  ['cookie-dough-cup',270,23],
 ])('uses approved per-serving figures for %s',(id,kcal,protein)=>{
  const recipe=dessertRecipes.find(r=>r.id===id);
  expect(recipe?.macros.kcal).toBe(kcal);
  expect(recipe?.macros.protein).toBe(protein);
 });
 it('leads with the ice cream and drops the brownie tile, without rounding',()=>{
  expect(dessertRecipes.map(r=>r.id)).toEqual(['protein-ice-cream','cheesecake-cup','cookie-dough-cup']);
  expect(DESSERT_HERO_ID).toBe('protein-ice-cream');
  expect(DESSERT_SUBTITLE).toContain("29 ג' חלבון");
  expect(DESSERT_SUBTITLE).toContain("28 ג' חלבון");
  expect(DESSERT_SUBTITLE).not.toMatch(/30|בראוני/);
 });
});
