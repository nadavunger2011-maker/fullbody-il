import { describe, it, expect } from 'vitest';
import { dessertRecipes } from '@/lib/proteinDesserts';

describe('dessert funnel per-serving nutrition',()=>{
 it.each([
  ['protein-brownies',110,9],
  ['protein-ice-cream',285,29],
  ['cheesecake-cup',305,28],
  ['cookie-dough-cup',270,23],
 ])('uses approved per-serving figures for %s',(id,kcal,protein)=>{
  const recipe=dessertRecipes.find(r=>r.id===id);
  expect(recipe?.macros.kcal).toBe(kcal);
  expect(recipe?.macros.protein).toBe(protein);
 });
});