import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CookbookTelegram, { CookbookTelegramButton } from '@/pages/CookbookTelegram';
import ProteinCookbook from '@/pages/ProteinCookbook';
import { cookbookTelegramDestination, type CookbookTelegramSource } from '@/lib/cookbookTelegram';
import { classifyOutbound } from '@/lib/outboundClicks';

const { trackLead, useActivePromo } = vi.hoisted(()=>({trackLead:vi.fn(),useActivePromo:vi.fn()}));
vi.mock('@/lib/landingPages', async original=>({...await original<typeof import('@/lib/landingPages')>(),trackLead}));
vi.mock('@/components/IherbDealBox',()=>({useActivePromo}));
afterEach(()=>{cleanup();vi.clearAllMocks();localStorage.clear();});

describe('cookbook Telegram attribution',()=>{
 it.each<CookbookTelegramSource>(['cookbook-thanks','cookbook-coupon-bar','cookbook-list','cookbook-recipe'])('attributes %s to one outbound telegram event',source=>{
  render(<CookbookTelegram source={source} title="הערוץ"/>);
  const link=screen.getByRole('link',{name:'הצטרפו לערוץ בטלגרם'});
  expect(link).toHaveAttribute('href','https://t.me/Fullbodeals');
  expect(link).toHaveAttribute('target','_blank');
  expect(link).toHaveAttribute('rel','noopener');
  fireEvent.click(link);
  expect(trackLead.mock.calls).toEqual([[source]]);
  const path=source==='cookbook-thanks'?'/protein-recipes/thanks':'/protein-recipes';
  const destination=cookbookTelegramDestination(link.getAttribute('href')!,path,link.getAttribute('data-cookbook-telegram-source'));
  expect(destination).toBe(`https://t.me/Fullbodeals#${source}`);
  expect(classifyOutbound(destination)).toBe('telegram_click');
 });
 it('does not attribute other pages, sources or destinations',()=>{
  expect(cookbookTelegramDestination('https://t.me/Fullbodeals','/deals','cookbook-list')).toBe('https://t.me/Fullbodeals');
  expect(cookbookTelegramDestination('https://t.me/Fullbodeals','/protein-recipes','other')).toBe('https://t.me/Fullbodeals');
  expect(cookbookTelegramDestination('https://example.com/','/protein-recipes','cookbook-list')).toBe('https://example.com/');
 });
 it('the compact button keeps the same source',()=>{
  render(<CookbookTelegramButton source="cookbook-coupon-bar" small/>);
  fireEvent.click(screen.getByRole('link',{name:'להצטרפות'}));
  expect(trackLead).toHaveBeenCalledWith('cookbook-coupon-bar');
 });
 it('does not put a Telegram invitation inside the email gate',()=>{
  useActivePromo.mockReturnValue({data:null});
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={['/protein-recipes?recipe=berry-vanilla-shake']}><HelmetProvider><ProteinCookbook/></HelmetProvider></MemoryRouter></QueryClientProvider>);
  const gate=screen.getByRole('dialog');
  expect(gate.querySelector('a[href="https://t.me/Fullbodeals"]')).toBeNull();
 });
});