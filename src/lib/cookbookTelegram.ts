export type CookbookTelegramSource = 'cookbook-thanks' | 'cookbook-coupon-bar' | 'cookbook-list' | 'cookbook-recipe';
const sources: CookbookTelegramSource[] = ['cookbook-thanks', 'cookbook-coupon-bar', 'cookbook-list', 'cookbook-recipe'];

/** Only cookbook channel links add source attribution; other outbound events stay unchanged. */
export function cookbookTelegramDestination(href: string, path: string, source: string | null): string {
 if (!['/protein-recipes', '/protein-recipes/thanks'].includes(path) || !sources.includes(source as CookbookTelegramSource)) return href;
 const url = new URL(href);
 if (url.hostname !== 't.me' || url.pathname !== '/Fullbodeals') return href;
 url.hash = source;
 return url.href;
}