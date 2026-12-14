import { describe,it,expect,vi,beforeEach } from 'vitest';
import { cookbookProducts,cookbookRecipes,cookbookCategories,cookbookAffiliate,scaleIngredient,shoppingProducts,ingredientLabel,sortCookbookRecipes } from '@/data/proteinCookbook';
import { classifyOutbound } from '@/lib/outboundClicks';
const { insert, invoke } = vi.hoisted(()=>({insert:vi.fn().mockResolvedValue({error:null}),invoke:vi.fn().mockResolvedValue({data:null,error:null})}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{from:vi.fn(()=>({insert})),functions:{invoke}}}));
import { cookbookUnlockSchema,unlockCookbook,COOKBOOK_CONSENT, cookbookIsUnlocked, saveCookbookUnlock, COOKBOOK_UNLOCK_KEY } from '@/lib/proteinCookbook';
describe('cookbook approved data and affiliate links',()=>{
 it('puts the three free recipes first in default order without changing the source order',()=>{
 const original=cookbookRecipes.map(r=>r.id);
 const ordered=sortCookbookRecipes(cookbookRecipes);
 expect(ordered.slice(0,3).map(r=>r.id)).toEqual(['choco-pb-shake','choco-overnight-oats','protein-brownies']);
 expect(ordered.slice(3).map(r=>r.id)).toEqual(cookbookRecipes.filter(r=>!r.free).map(r=>r.id));
 expect(cookbookRecipes.map(r=>r.id)).toEqual(original);
 });
 it.each(cookbookCategories)('keeps free recipes first within the %s category',category=>{
 const filtered=cookbookRecipes.filter(r=>category==='הכול'||r.category===category);
 expect(sortCookbookRecipes(filtered).map(r=>r.id)).toEqual([...filtered.filter(r=>r.free),...filtered.filter(r=>!r.free)].map(r=>r.id));
 });
 it('honors explicit protein sorting instead of free-first ordering',()=>{
 const ordered=sortCookbookRecipes(cookbookRecipes,'protein');
 expect(ordered.map(r=>r.macros.protein)).toEqual([39,38,38,38,36,30,30,29,29,28,24,23,21,16,9,7]);
 expect(ordered.slice(0,4).map(r=>r.id)).toEqual(['choco-pb-shake','choco-overnight-oats','vanilla-pancakes','mug-brownie']);
 });
 it('has sixteen unique recipes and exactly the three approved free recipes',()=>{
 expect(cookbookRecipes).toHaveLength(16);expect(new Set(cookbookRecipes.map(r=>r.id)).size).toBe(16);
 expect(cookbookRecipes.filter(r=>r.free).map(r=>r.id)).toEqual(['choco-pb-shake','choco-overnight-oats','protein-brownies']);
 });
 it('adds the approved locked microwave mug brownie with exact nutrition and method',()=>{
 const mug=cookbookRecipes.find(r=>r.id==='mug-brownie');
 expect(mug).toMatchObject({category:'קינוחים',title:'בראוני בספל',time:"5 דק'",baseServings:1,tags:['מיקרווגל'],free:false,macros:{kcal:330,protein:38,carbs:12,fat:15}});
 expect(mug?.ingredients.map(i=>[i.amount,i.unit,i.product])).toEqual([[1,'סקופ','whey'],[15,"ג'",'almond'],[1,'כפית','cacao'],[1,'',undefined],[2,'כפות',undefined],[.5,'כפית',undefined],[1,'כפית','sweet'],[5,"ג'",'chips']]);
 expect(mug?.steps).toEqual(['מערבבים בספל גדול את היבשים.','מוסיפים ביצה ויוגורט ומערבבים עד שאין גושים.','מפזרים צ\'יפס מלמעלה.','מיקרוגל 60–80 שניות – המרכז צריך להישאר מעט רך.']);
 });
 it('has the fourteen allowed iHerb destinations, with each product key defined',()=>{
 const allowedIds=['27509','82707','9858','27527','74271','89516','89504','38245','77017','79887','79888','80993','73340','99195'];
 expect(Object.values(cookbookProducts).map(p=>p.url.split('/').pop())).toEqual(allowedIds);
 for(const r of cookbookRecipes){expect(r.ingredients.length).toBeGreaterThan(0);expect(r.steps.length).toBeGreaterThan(0);expect(r.baseServings).toBeGreaterThan(0);
 for(const i of r.ingredients){expect(i.amount).toBeGreaterThan(0);if(i.product)expect(cookbookProducts[i.product]).toBeDefined();}if(r.tipProduct)expect(cookbookProducts[r.tipProduct]).toBeDefined();}
 });
 it('builds only allowed encoded URLs with recipe and list attribution, recognized by the existing tracker',()=>{
 for(const key of Object.keys(cookbookProducts) as (keyof typeof cookbookProducts)[]){
 for(const r of [...cookbookRecipes.map(r=>r.id),'list']){const href=cookbookAffiliate(key,r),url=new URL(href);expect(url.origin+url.pathname).toBe('https://iherb.pxf.io/c/3215306/1665867/19332');expect(url.searchParams.get('subId1')).toBe(`cookbook-${r}`);expect(url.searchParams.get('u')).toBe(cookbookProducts[key].url);expect(classifyOutbound(href)).toBe('affiliate_click');}
 }expect(()=>cookbookAffiliate('whey','unapproved-id')).toThrow();
 });
 it('scales both quantity and secondary grams, preserving per-serving macros',()=>{
 const shake=cookbookRecipes[0];expect(scaleIngredient(shake.ingredients[0],2,1)).toMatchObject({amount:2,grams:60});
 expect(scaleIngredient(shake.ingredients[2],3,1).amount).toBe(1.5);
 expect(scaleIngredient(shake.ingredients[4],2,1)).toMatchObject({amount:8,amountMax:10});
 const bars=cookbookRecipes.find(r=>r.id==='homemade-bars')!;expect(scaleIngredient(bars.ingredients[1],4,8)).toMatchObject({amount:1.5,grams:45});
 expect(shake.macros).toEqual({kcal:340,protein:39,carbs:34,fat:6});expect(()=>scaleIngredient(shake.ingredients[0],0,1)).toThrow();
 });
 it('keeps unknown grocery quantities labeled and aggregates products without duplicates',()=>{
 expect(ingredientLabel(cookbookRecipes[2].ingredients[4])).toBe('קרח');
 const keys=shoppingProducts(['choco-pb-shake','choco-overnight-oats']);expect(keys).toEqual(['whey','pb2','oats','chia','cacao']);expect(shoppingProducts(['unknown'])).toEqual([]);
 });
});
describe('email gate consent and privacy',()=>{
 beforeEach(()=>{insert.mockClear();insert.mockResolvedValue({error:null});invoke.mockClear();invoke.mockResolvedValue({data:null,error:null});window.history.replaceState(null,'','/protein-recipes?utm_source=qa&utm_campaign=cookbook-qa');});
 it('validates and normalizes email, rejects invalid email and long names',()=>{
 expect(cookbookUnlockSchema.parse({email:' TEST@Example.COM ',marketing_consent:false}).email).toBe('test@example.com');
 expect(cookbookUnlockSchema.safeParse({email:'not-email',marketing_consent:false}).success).toBe(false);
 expect(cookbookUnlockSchema.safeParse({email:'a@b.com',first_name:'a'.repeat(81),marketing_consent:false}).success).toBe(false);
 });
 it.each([false,true])('unlocks with consent %s and records only the explicit consent, without PII in analytics',async consent=>{
 localStorage.setItem('identified_user_email','private@example.com');
 await unlockCookbook({email:'Person@Example.com',first_name:'שם',marketing_consent:consent});
 expect(insert.mock.calls[0][0]).toMatchObject({email:'person@example.com',marketing_consent:consent,consent_text:COOKBOOK_CONSENT,source:'protein-cookbook',utm_source:'qa',utm_campaign:'cookbook-qa'});
 expect(insert.mock.calls[1][0]).toEqual({event_type:'cookbook_unlock',page_path:'/protein-recipes',source:'protein-cookbook',utm_source:'qa',utm_medium:null,utm_campaign:'cookbook-qa',utm_content:null});
 const subscriberId=insert.mock.calls[0][0].id;
 expect(subscriberId).toMatch(/^[0-9a-f-]{36}$/);
 if(consent)expect(invoke).toHaveBeenCalledWith('sender-sync',{body:{subscriber_id:subscriberId}});else expect(invoke).not.toHaveBeenCalled();
 });
 it('does not block signup or show an error when Sender is slow or unavailable',async()=>{
 invoke.mockImplementationOnce(()=>new Promise(()=>{}));
 await expect(unlockCookbook({email:'slow@example.com',marketing_consent:true})).resolves.toBeUndefined();
 expect(invoke).toHaveBeenCalledTimes(1);
 invoke.mockRejectedValueOnce(new Error('Sender unavailable'));
 await expect(unlockCookbook({email:'unavailable@example.com',marketing_consent:true})).resolves.toBeUndefined();
 expect(invoke).toHaveBeenCalledTimes(2);
 });
 it('preserves dessert landing source and all URL UTMs without analytics PII',async()=>{
 window.history.replaceState(null,'','/protein-desserts?utm_source=meta&utm_medium=paid&utm_campaign=desserts&utm_content=brownie');
 await unlockCookbook({email:'Person@Example.com',marketing_consent:false},'protein-desserts');
 expect(insert.mock.calls[0][0]).toMatchObject({source:'protein-desserts',utm_source:'meta',utm_medium:'paid',utm_campaign:'desserts',utm_content:'brownie',marketing_consent:false});
 expect(insert.mock.calls[1][0]).toEqual({event_type:'cookbook_unlock',page_path:'/protein-desserts',source:'protein-desserts',utm_source:'meta',utm_medium:'paid',utm_campaign:'desserts',utm_content:'brownie'});
 });
 it('unlocks from the email URL and keeps access after the parameter is removed',()=>{
 localStorage.removeItem(COOKBOOK_UNLOCK_KEY);window.history.replaceState(null,'','/protein-recipes?unlock=1');
 expect(cookbookIsUnlocked()).toBe(true);expect(localStorage.getItem(COOKBOOK_UNLOCK_KEY)).toBe('1');
 window.history.replaceState(null,'','/protein-recipes');expect(cookbookIsUnlocked()).toBe(true);
 });
 it('does not unlock for other parameter values',()=>{
 localStorage.removeItem(COOKBOOK_UNLOCK_KEY);window.history.replaceState(null,'','/protein-recipes?unlock=0');expect(cookbookIsUnlocked()).toBe(false);
 saveCookbookUnlock();expect(cookbookIsUnlocked()).toBe(true);
 });
 it('does not report an unlock or call Sender if saving fails',async()=>{insert.mockResolvedValueOnce({error:{message:'no'}});await expect(unlockCookbook({email:'a@example.com',marketing_consent:true})).rejects.toThrow();expect(insert).toHaveBeenCalledTimes(1);expect(invoke).not.toHaveBeenCalled();});
});
