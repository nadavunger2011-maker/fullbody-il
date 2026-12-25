import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Plus, Trash2, Pencil, Send } from 'lucide-react';

type Row = {
  id: string; title: string; body_html: string; button_text: string | null;
  button_url: string | null; sub_id: string; scheduled_for: string;
  status: string; error: string | null; telegram_message_id: number | null;
  published_at: string | null;
};
const CHANNEL = import.meta.env.VITE_TELEGRAM_CHANNEL_USERNAME as string | undefined;
const MIN_GAP_MS = 3 * 60 * 60 * 1000;

// Mirrors supabase/functions/telegram-publish/policy.ts (iherbDeeplink / articleLink).
function iherbDeeplink(subId: string, productUrl: string): string {
  return `https://iherb.pxf.io/c/3215306/1665867/19332?subId1=${encodeURIComponent(subId)}&u=${encodeURIComponent(productUrl)}`;
}
function articleLink(path: string, subId: string): string {
  const p = path.replace(/^\/+/, '');
  return `https://fullbody.co.il/${p}${p.includes('?') ? '&' : '?'}utm_source=telegram&utm_medium=channel&utm_campaign=${encodeURIComponent(subId)}`;
}

const emptyForm = {
  title: '', body_html: '', button_text: '', target_type: 'iherb' as 'iherb' | 'site' | 'none',
  target: 'https://www.iherb.com/specials', sub_id: 'tg-deal', scheduled_for: '',
};
const inputCls = 'bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm w-full';

/** ISO instant -> datetime-local value in Asia/Jerusalem. */
function toIsraelInput(iso: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

/** datetime-local value read as Asia/Jerusalem wall time -> ISO instant. */
function israelInputToIso(local: string) {
  const asUtc = new Date(`${local}:00Z`).getTime();
  const offsetMs = new Date(toIsraelInput(new Date(asUtc).toISOString()) + ':00Z').getTime() - asUtc;
  return new Date(asUtc - offsetMs).toISOString();
}

function parseButtonUrl(url: string | null): { target_type: typeof emptyForm.target_type; target: string } {
  if (!url) return { target_type: 'none', target: '' };
  try {
    const u = new URL(url);
    if (u.hostname === 'iherb.pxf.io') return { target_type: 'iherb', target: u.searchParams.get('u') ?? url };
    if (u.hostname === 'fullbody.co.il') return { target_type: 'site', target: u.pathname.replace(/^\//, '') };
  } catch { /* keep raw below */ }
  return { target_type: 'iherb', target: url };
}

export default function AdminTelegramQueue() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('telegram_posts')
      .select('id,title,body_html,button_text,button_url,sub_id,scheduled_for,status,error,telegram_message_id,published_at')
      .order('scheduled_for', { ascending: false }).limit(200);
    if (error) setErr(error.message);
    else { setErr(null); setRows(data as Row[]); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const gapWarning = useMemo(() => {
    if (!form.scheduled_for || !rows) return null;
    const when = new Date(israelInputToIso(form.scheduled_for)).getTime();
    const clash = rows.find(r => {
      if (r.id === editingId) return false;
      const at = r.status === 'published' && r.published_at
        ? new Date(r.published_at).getTime()
        : r.status === 'queued' ? new Date(r.scheduled_for).getTime() : null;
      return at !== null && Math.abs(at - when) < MIN_GAP_MS;
    });
    return clash
      ? `שים לב: פחות מ־3 שעות מהפוסט "${clash.title}" (${new Date(clash.published_at ?? clash.scheduled_for).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem' })}). המפרסם יעכב את המאוחר מביניהם.`
      : null;
  }, [form.scheduled_for, rows, editingId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const subId = form.sub_id.trim() || 'tg-deal';
    const buttonUrl = form.target_type === 'none' || !form.button_text.trim() ? null
      : form.target_type === 'iherb' ? iherbDeeplink(subId, form.target.trim())
      : articleLink(form.target.trim(), subId);
    const payload = {
      title: form.title.trim(),
      body_html: form.body_html.trim(),
      button_text: form.button_text.trim() || null,
      button_url: buttonUrl,
      sub_id: subId,
      scheduled_for: israelInputToIso(form.scheduled_for),
      status: 'queued',
    };
    const { error } = editingId
      ? await supabase.from('telegram_posts').update(payload).eq('id', editingId).eq('status', 'queued')
      : await supabase.from('telegram_posts').insert(payload);
    setSaving(false);
    if (error) { toast.error(`השמירה נכשלה: ${error.message}`); return; }
    toast.success(editingId ? 'הפוסט עודכן' : 'הפוסט נכנס לתור');
    if (gapWarning) toast.warning(gapWarning);
    setForm(emptyForm);
    setEditingId(null);
    load();
  }

  function startEdit(r: Row) {
    const parsed = parseButtonUrl(r.button_url);
    setEditingId(r.id);
    setForm({
      title: r.title, body_html: r.body_html, button_text: r.button_text ?? '',
      target_type: parsed.target_type, target: parsed.target,
      sub_id: r.sub_id || 'tg-deal', scheduled_for: toIsraelInput(r.scheduled_for),
    });
  }

  async function remove(r: Row) {
    if (!window.confirm(`למחוק מהתור את "${r.title}"?`)) return;
    const { error } = await supabase.from('telegram_posts').delete().eq('id', r.id).eq('status', 'queued');
    if (error) toast.error(`המחיקה נכשלה: ${error.message}`);
    else { toast.success('הפוסט נמחק מהתור'); if (editingId === r.id) { setEditingId(null); setForm(emptyForm); } load(); }
  }

  const visibleLen = form.body_html.replace(/<[^>]*>/g, '').length;

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white/[0.03] border border-white/5 rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-1 flex items-center gap-2">
          {editingId ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {editingId ? `עריכת פוסט: ${form.title}` : 'הוסף פוסט לתור'}
        </h3>
        <p className="text-[11px] text-gray-500 mb-4">
          גילוי השותפים מתווסף אוטומטית בפרסום. אפשר HTML פשוט כמו &lt;b&gt;. מעל 1024 תווים הפוסט יישלח כהודעת טקסט בלי תמונה.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" placeholder="כותרת פנימית" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} className={inputCls} required />
          <input type="datetime-local" value={form.scheduled_for} aria-label="מתוזמן לשעון ישראל"
            onChange={e => setForm({ ...form, scheduled_for: e.target.value })} className={inputCls} required />
          <input type="text" placeholder="sub_id" dir="ltr" value={form.sub_id}
            onChange={e => setForm({ ...form, sub_id: e.target.value })} className={inputCls} />
          <textarea placeholder="גוף הפוסט בעברית" value={form.body_html} rows={6}
            onChange={e => setForm({ ...form, body_html: e.target.value })}
            className={`${inputCls} md:col-span-3`} required />
          <input type="text" placeholder="טקסט כפתור (אופציונלי)" value={form.button_text}
            onChange={e => setForm({ ...form, button_text: e.target.value })} className={inputCls} />
          <select value={form.target_type} aria-label="יעד הכפתור"
            onChange={e => setForm({ ...form, target_type: e.target.value as typeof form.target_type })}
            className={inputCls}>
            <option value="iherb">קישור iHerb</option>
            <option value="site">עמוד באתר</option>
            <option value="none">בלי כפתור</option>
          </select>
          {form.target_type !== 'none' && (
            <input type="text" dir="ltr"
              placeholder={form.target_type === 'iherb' ? 'https://www.iherb.com/…' : 'iherb-coupon'}
              value={form.target}
              onChange={e => setForm({ ...form, target: e.target.value })} className={inputCls} required />
          )}
        </div>
        <p className="text-[11px] text-gray-500 mt-2">{visibleLen} תווים גלויים · שעון ישראל</p>
        {gapWarning && <p className="text-xs text-amber-400 mt-2">{gapWarning}</p>}
        <div className="flex gap-2 mt-4">
          <button type="submit" disabled={saving}
            className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-medium py-2 px-4 rounded-lg text-sm transition">
            {saving ? 'שומר…' : editingId ? 'שמור שינויים' : 'הוסף לתור'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}
              className="bg-white/5 hover:bg-white/10 text-gray-300 font-medium py-2 px-4 rounded-lg text-sm transition">
              ביטול
            </button>
          )}
        </div>
      </form>

      <div className="bg-white/[0.03] border border-white/5 rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-1 flex items-center gap-2"><Send className="w-4 h-4" /> תור טלגרם</h3>
        <p className="text-[11px] text-gray-500 mb-4">פוסט אחד לכל היותר בכל הרצה, ולפחות 3 שעות בין פרסומים</p>
        {err ? <p className="text-xs text-red-400">{err}</p> : !rows ? <p className="text-xs text-gray-500">טוען…</p> : rows.length === 0 ? <p className="text-xs text-gray-500">אין פוסטים בתור.</p> : (
          <table className="w-full text-xs">
            <thead><tr className="text-gray-500 text-right"><th className="pb-2 font-medium">כותרת</th><th className="pb-2 font-medium">מתוזמן</th><th className="pb-2 font-medium">סטטוס</th><th className="pb-2 font-medium">שגיאה</th><th className="pb-2 font-medium">הודעה</th><th className="pb-2 font-medium"></th></tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} className="border-t border-white/5">
                  <td className="py-2 pl-2">{r.title}</td>
                  <td className="py-2" dir="ltr">{new Date(r.scheduled_for).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem' })}</td>
                  <td className="py-2">{r.status}</td>
                  <td className="py-2 text-red-400 max-w-[240px] truncate" title={r.error ?? ''}>{r.error ?? '—'}</td>
                  <td className="py-2">{r.telegram_message_id ? (CHANNEL ? <a className="text-blue-400 underline" href={`https://t.me/${CHANNEL.replace(/^@/, '')}/${r.telegram_message_id}`} target="_blank" rel="noopener noreferrer">#{r.telegram_message_id}</a> : `#${r.telegram_message_id}`) : '—'}</td>
                  <td className="py-2 whitespace-nowrap">
                    {r.status === 'queued' && (
                      <>
                        <button onClick={() => startEdit(r)} className="text-gray-500 hover:text-white transition ml-2" aria-label={`ערוך ${r.title}`}>
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => remove(r)} className="text-gray-500 hover:text-red-400 transition" aria-label={`מחק ${r.title}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
