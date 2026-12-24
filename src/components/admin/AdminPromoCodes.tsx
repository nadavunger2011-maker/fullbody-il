import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Plus, Trash2, Pencil, TicketPercent } from 'lucide-react';

type PromoRow = {
  id: string;
  code: string;
  headline: string;
  detail: string | null;
  target_url: string;
  sub_id: string;
  expires_at: string;
  active: boolean;
  status_note: string | null;
  created_at: string;
};

const emptyForm = {
  code: '',
  headline: '',
  detail: '',
  target_url: '',
  sub_id: 'site-coupon-page',
  expires_at: '',
  status_note: '',
  active: true,
};

const inputCls = 'bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm w-full';

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminPromoCodes() {
  const [rows, setRows] = useState<PromoRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('site_promo')
      .select('*')
      .order('expires_at', { ascending: false });
    if (error) setErr(error.message);
    else { setErr(null); setRows(data as PromoRow[]); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      code: form.code.trim().toUpperCase(),
      headline: form.headline.trim(),
      detail: form.detail.trim() || null,
      target_url: form.target_url.trim(),
      sub_id: form.sub_id.trim() || 'site-coupon-page',
      expires_at: new Date(form.expires_at).toISOString(),
      status_note: form.status_note.trim() || null,
      active: form.active,
    };
    const { error } = editingId
      ? await supabase.from('site_promo').update(payload).eq('id', editingId)
      : await supabase.from('site_promo').insert(payload);
    setSaving(false);
    if (error) {
      toast.error(`השמירה נכשלה: ${error.message}`);
      return;
    }
    toast.success(editingId ? 'הקוד עודכן' : 'הקוד נוסף');
    setForm(emptyForm);
    setEditingId(null);
    load();
  }

  function startEdit(r: PromoRow) {
    setEditingId(r.id);
    setForm({
      code: r.code,
      headline: r.headline,
      detail: r.detail ?? '',
      target_url: r.target_url,
      sub_id: r.sub_id,
      expires_at: toLocalInput(r.expires_at),
      status_note: r.status_note ?? '',
      active: r.active,
    });
  }

  async function toggleActive(r: PromoRow) {
    const { error } = await supabase.from('site_promo').update({ active: !r.active }).eq('id', r.id);
    if (error) toast.error(`העדכון נכשל: ${error.message}`);
    else load();
  }

  async function remove(r: PromoRow) {
    if (!window.confirm(`למחוק את הקוד ${r.code}?`)) return;
    const { error } = await supabase.from('site_promo').delete().eq('id', r.id);
    if (error) toast.error(`המחיקה נכשלה: ${error.message}`);
    else { toast.success('הקוד נמחק'); load(); }
  }

  const now = Date.now();

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white/[0.03] border border-white/5 rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-1 flex items-center gap-2">
          {editingId ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {editingId ? `עריכת קוד ${form.code}` : 'הוסף קוד קופון'}
        </h3>
        <p className="text-[11px] text-gray-500 mb-4">הקודים מוצגים בעמוד הקופון רק כשהם פעילים ובתוקף. לפני פרסום: בדיקה בעגלה במשלוח לישראל.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" placeholder="קוד (למשל LASTSALE26)" dir="ltr" value={form.code}
            onChange={e => setForm({ ...form, code: e.target.value })} className={inputCls} required />
          <input type="text" placeholder="כותרת (למשל 20% הנחה מעל 80$)" value={form.headline}
            onChange={e => setForm({ ...form, headline: e.target.value })} className={inputCls} required />
          <input type="datetime-local" value={form.expires_at} aria-label="תוקף עד"
            onChange={e => setForm({ ...form, expires_at: e.target.value })} className={inputCls} required />
          <input type="text" placeholder="פירוט (אופציונלי)" value={form.detail}
            onChange={e => setForm({ ...form, detail: e.target.value })} className={inputCls} />
          <input type="text" placeholder="הערת סטטוס (למשל נבדק בעגלה – עובד)" value={form.status_note}
            onChange={e => setForm({ ...form, status_note: e.target.value })} className={inputCls} />
          <input type="text" placeholder="sub_id" dir="ltr" value={form.sub_id}
            onChange={e => setForm({ ...form, sub_id: e.target.value })} className={inputCls} />
          <input type="url" placeholder="קישור אפיליאייט (iherb.pxf.io…)" dir="ltr" value={form.target_url}
            onChange={e => setForm({ ...form, target_url: e.target.value })} className={`${inputCls} md:col-span-2`} required />
          <label className="flex items-center gap-2 text-sm text-gray-300 px-1">
            <input type="checkbox" checked={form.active}
              onChange={e => setForm({ ...form, active: e.target.checked })} className="w-4 h-4 accent-blue-500" />
            פעיל
          </label>
        </div>
        <div className="flex gap-2 mt-4">
          <button type="submit" disabled={saving}
            className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-medium py-2 px-4 rounded-lg text-sm transition">
            {saving ? 'שומר…' : editingId ? 'שמור שינויים' : 'הוסף קוד'}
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
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><TicketPercent className="w-4 h-4" /> קודי קופון</h3>
        {err ? <p className="text-xs text-red-400">{err}</p>
          : !rows ? <p className="text-xs text-gray-500">טוען…</p>
          : rows.length === 0 ? <p className="text-xs text-gray-500">אין קודים במערכת.</p>
          : (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-500 text-right">
                  <th className="pb-2 font-medium">קוד</th>
                  <th className="pb-2 font-medium">כותרת</th>
                  <th className="pb-2 font-medium">בתוקף עד</th>
                  <th className="pb-2 font-medium">סטטוס</th>
                  <th className="pb-2 font-medium">פעיל</th>
                  <th className="pb-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => {
                  const expired = new Date(r.expires_at).getTime() < now;
                  return (
                    <tr key={r.id} className="border-t border-white/5">
                      <td className="py-2 pl-2 font-mono" dir="ltr">{r.code}</td>
                      <td className="py-2 pl-2">{r.headline}</td>
                      <td className="py-2 pl-2" dir="ltr">
                        {new Date(r.expires_at).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem' })}
                      </td>
                      <td className="py-2 pl-2">
                        <span className={r.active && !expired ? 'text-emerald-400' : expired ? 'text-red-400' : 'text-gray-500'}>
                          {expired ? 'פג תוקף' : r.active ? 'מוצג באתר' : 'כבוי'}
                        </span>
                      </td>
                      <td className="py-2 pl-2">
                        <input type="checkbox" checked={r.active} onChange={() => toggleActive(r)}
                          aria-label={`פעיל ${r.code}`} className="w-4 h-4 accent-blue-500" />
                      </td>
                      <td className="py-2 whitespace-nowrap">
                        <button onClick={() => startEdit(r)} className="text-gray-500 hover:text-white transition ml-2" aria-label={`ערוך ${r.code}`}>
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => remove(r)} className="text-gray-500 hover:text-red-400 transition" aria-label={`מחק ${r.code}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
      </div>
    </div>
  );
}
