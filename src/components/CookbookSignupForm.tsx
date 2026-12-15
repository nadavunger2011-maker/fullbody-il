import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { COOKBOOK_CONSENT, cookbookUnlockSchema, unlockCookbook, type CookbookSource } from '@/lib/proteinCookbook';

export default function CookbookSignupForm({source='protein-cookbook',onSuccess,label='פתחו לי את ספר המתכונים'}:{source?:CookbookSource;onSuccess:()=>void;label?:string}) {
 const [email,setEmail]=useState(''),[name,setName]=useState(''),[consent,setConsent]=useState(false),[error,setError]=useState('');
 const mutation=useMutation({mutationFn:(input:Parameters<typeof unlockCookbook>[0])=>unlockCookbook(input,source),onSuccess,onError:e=>setError(e.message)});
 return <form className="ckb-signup-form" onSubmit={e=>{e.preventDefault();setError('');const parsed=cookbookUnlockSchema.safeParse({email,first_name:name,marketing_consent:consent});if(!parsed.success){setError(parsed.error.issues[0].message);return;}mutation.mutate(parsed.data);}}>
 <label>כתובת מייל<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" dir="ltr"/></label>
 <label>שם פרטי (לא חובה)<input autoComplete="given-name" maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="איך קוראים לכם?"/></label>
 <div className="ckb-consent-box"><label className="ckb-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{COOKBOOK_CONSENT}</span></label></div>
 <p className="ckb-muted">הספר נפתח גם בלי הסכמה לדיוור.</p>
 {error&&<p role="alert" className="ckb-error">{error}</p>}
 <button className="ckb-button" type="submit" disabled={mutation.isPending}>{mutation.isPending?'פותחים את הספר…':label}<ArrowLeft size={18}/></button>
 <p className="ckb-privacy">המייל נשמר לצורך פתיחת הספר. דיוור שיווקי רק בהסכמתכם. <Link to="/privacy-policy">מדיניות פרטיות</Link></p>
 </form>;
}