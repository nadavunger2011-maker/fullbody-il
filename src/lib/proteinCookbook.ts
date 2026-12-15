import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
export const COOKBOOK_CONSENT = 'כן! שלחו לי למייל עוד מתכוני חלבון, טיפים ודילים על מוצרים (דיוור שיווקי – אפשר להסיר בקליק)';
export const cookbookUnlockSchema = z.object({
 email:z.string().trim().email('כתובת המייל אינה תקינה').max(254).transform(v=>v.toLowerCase()),
 first_name:z.string().trim().max(80,'השם ארוך מדי').optional().default(''),
 marketing_consent:z.boolean(),
});
export function cookbookUtm() {
 const p = new URLSearchParams(window.location.search);
 return Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content'].map(k=>[k,p.get(k)?.slice(0,200)||null])) as {utm_source:string|null;utm_medium:string|null;utm_campaign:string|null;utm_content:string|null};
}
export const COOKBOOK_UNLOCK_KEY = 'fullbody-cookbook-unlocked';
export type CookbookSource = 'protein-cookbook' | 'protein-desserts';
export function cookbookIsUnlocked() {
 try {
  if (new URLSearchParams(window.location.search).get('unlock') === '1') { localStorage.setItem(COOKBOOK_UNLOCK_KEY,'1'); return true; }
  return localStorage.getItem(COOKBOOK_UNLOCK_KEY) === '1';
 } catch { return new URLSearchParams(window.location.search).get('unlock') === '1'; }
}
export function saveCookbookUnlock() { try { localStorage.setItem(COOKBOOK_UNLOCK_KEY,'1'); } catch {} }
export async function unlockCookbook(input:z.input<typeof cookbookUnlockSchema>, source:CookbookSource='protein-cookbook') {
 if (!['protein-cookbook','protein-desserts'].includes(source)) throw new Error('מקור הרשמה אינו תקין');
 const data = cookbookUnlockSchema.parse(input);
 const utm = cookbookUtm();
 const subscriberId = crypto.randomUUID();
 const {error} = await supabase.from('cookbook_subscribers').insert({id:subscriberId,email:data.email!,marketing_consent:data.marketing_consent,first_name:data.first_name||null,consent_text:COOKBOOK_CONSENT,source,...utm});
 if(error) throw new Error('לא הצלחנו לשמור את ההרשמה. נסו שוב.');
 // Sender sync is consent-only and deliberately fire-and-forget so it never blocks or exposes errors to signup.
 if(data.marketing_consent) void supabase.functions.invoke('sender-sync',{body:{subscriber_id:subscriberId}}).catch(()=>undefined);
 // Do not use trackEvent here: it enriches events with identified-user PII.
 await supabase.from('analytics_events').insert({event_type:'cookbook_unlock',page_path:source==='protein-desserts'?'/protein-desserts':'/protein-recipes',source,...utm});
}
export function readCookbookList(key:string):string[] {
 try {const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value.filter(v=>typeof v==='string'):[];}catch{return [];}
}
