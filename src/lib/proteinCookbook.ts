import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
export const COOKBOOK_CONSENT = 'אשמח לקבל במייל מתכונים חדשים וקודי הנחה (אפשר להסיר בכל רגע)';
export const cookbookUnlockSchema = z.object({
 email:z.string().trim().email('כתובת המייל אינה תקינה').max(254).transform(v=>v.toLowerCase()),
 first_name:z.string().trim().max(80,'השם ארוך מדי').optional().default(''),
 marketing_consent:z.boolean(),
});
export function cookbookUtm() {
 const p = new URLSearchParams(window.location.search);
 return Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content'].map(k=>[k,p.get(k)?.slice(0,200)||null])) as {utm_source:string|null;utm_medium:string|null;utm_campaign:string|null;utm_content:string|null};
}
export async function unlockCookbook(input:z.input<typeof cookbookUnlockSchema>) {
 const data = cookbookUnlockSchema.parse(input);
 const utm = cookbookUtm();
 const {error} = await supabase.from('cookbook_subscribers').insert({email:data.email!,marketing_consent:data.marketing_consent,first_name:data.first_name||null,consent_text:COOKBOOK_CONSENT,source:'protein-cookbook',...utm});
 if(error) throw new Error('לא הצלחנו לשמור את ההרשמה. נסו שוב.');
 // Do not use trackEvent here: it enriches events with identified-user PII.
 await supabase.from('analytics_events').insert({event_type:'cookbook_unlock',page_path:'/protein-recipes',...utm});
}
export function readCookbookList(key:string):string[] {
 try {const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value.filter(v=>typeof v==='string'):[];}catch{return [];}
}
