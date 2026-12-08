import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { popupMetrics } from '@/lib/telegramPopup';

export default function AdminTelegramPopup() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['telegram-popup-metrics'],
    staleTime: 60_000,
    queryFn: async () => Promise.all([7, 30].map(async days => {
      const since = new Date(Date.now() - days * 86400000).toISOString();
      const count = async (type: string) => {
        const { count, error } = await supabase.from('analytics_events').select('id', { count: 'exact', head: true }).eq('event_type', type).gte('created_at', since);
        if (error) throw error;
        return count ?? 0;
      };
      const [views, clicks] = await Promise.all([count('telegram_popup_view'), count('telegram_popup_click')]);
      return { days, ...popupMetrics(views, clicks) };
    })),
  });
  return <section dir="rtl" className="rounded-xl border border-white/5 bg-white/[0.03] p-5">
    <h3 className="mb-2 text-sm font-semibold">חלונית קופוני טלגרם</h3>
    <p className="mb-4 text-xs text-gray-400">לחיצות הצטרפות מהחלונית — לא אישור הצטרפות בפועל לערוץ</p>
    {isLoading ? <p>טוען נתונים…</p> : error ? <p>לא ניתן לטעון את נתוני החלונית.</p> : <div className="grid gap-4 sm:grid-cols-2">{data?.map(row => <div key={row.days} className="rounded-lg border border-white/10 p-4">
      <h4 className="mb-3 text-sm font-bold">{row.days} הימים האחרונים</h4>
      <dl className="grid grid-cols-3 gap-2 text-sm"><div><dt className="text-gray-400">צפיות</dt><dd className="mt-1 text-xl font-bold">{row.views.toLocaleString()}</dd></div><div><dt className="text-gray-400">לחיצות הצטרפות</dt><dd className="mt-1 text-xl font-bold">{row.clicks.toLocaleString()}</dd></div><div><dt className="text-gray-400">שיעור לחיצה</dt><dd className="mt-1 text-xl font-bold">{row.rate.toFixed(1)}%</dd></div></dl>
    </div>)}</div>}
  </section>;
}