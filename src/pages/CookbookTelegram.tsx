import { Send } from 'lucide-react';
import { DEALS_TELEGRAM_URL, trackLead } from '@/lib/landingPages';
import type { CookbookTelegramSource } from '@/lib/cookbookTelegram';

export function CookbookTelegramButton({source, small=false}:{source:CookbookTelegramSource;small?:boolean}) {
 return <a className={`ckb-telegram-button${small?' ckb-telegram-small':''}`} href={DEALS_TELEGRAM_URL} target="_blank" rel="noopener" data-cookbook-telegram-source={source} onClick={()=>trackLead(source)}><Send size={18} aria-hidden="true"/>{small?'להצטרפות':'הצטרפו לערוץ בטלגרם'}</a>;
}

export default function CookbookTelegram({source,title,children}:{source:CookbookTelegramSource;title:string;children?:React.ReactNode}) {
 return <aside className="ckb-telegram-card ckb-no-print" aria-label={title}><h3>{title}</h3>{children&&<p>{children}</p>}<CookbookTelegramButton source={source}/></aside>;
}