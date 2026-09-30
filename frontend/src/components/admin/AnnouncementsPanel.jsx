import { useEffect, useState } from "react";
import { Megaphone, Trash2, Plus, Clock } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errDetail } from "@/lib/api";

const inp = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-terra";
const fmt = (iso) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export const AnnouncementsPanel = ({ onAuthError }) => {
  const [list, setList] = useState([]);
  const [text, setText] = useState("");
  const [days, setDays] = useState(7);
  const [until, setUntil] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = () => adminApi.get("/admin/announcements").then((r) => setList(r.data)).catch((e) => { if (e?.response?.status === 401) onAuthError(); });
  useEffect(() => { reload(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const endsAt = () => {
    if (until) { const d = new Date(until); d.setHours(23, 59, 59, 0); return d; }
    return new Date(Date.now() + Number(days || 0) * 86400000);
  };
  const add = async () => {
    if (!text.trim()) return toast.error("Write the announcement text");
    if (!until && !(Number(days) > 0)) return toast.error("Enter the number of days or pick an end date");
    setBusy(true);
    try {
      await adminApi.post("/admin/announcements", { text: text.trim(), ends_at: endsAt().toISOString() });
      setText(""); setUntil(""); setDays(7);
      await reload(); toast.success("Announcement is live on Home");
    } catch (e) { toast.error(errDetail(e)); } finally { setBusy(false); }
  };
  const remove = async (a) => {
    if (!window.confirm("Remove this announcement from the website now?")) return;
    try { await adminApi.delete(`/admin/announcements/${a.id}`); await reload(); toast.success("Announcement removed"); } catch (e) { toast.error(errDetail(e)); }
  };

  const now = Date.now();
  return (
    <section data-testid="admin-announcements" className="max-w-3xl">
      <p className="eyebrow">Announcements</p>
      <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Home page announcements</h2>
      <p className="mt-1 text-sm text-dim">Shows as a banner at the very top of Home. Each announcement disappears automatically after its end date — or delete it early here.</p>

      <div data-testid="announcement-add" className="mt-6 space-y-3 rounded-2xl border border-terra/30 bg-white p-4 sm:p-5">
        <textarea data-testid="announcement-text" value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={400} placeholder="e.g. Admissions open for Session 2026–27 — limited seats. New batch for Class 10th starts 1st July." className={inp} />
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-terra">Visible for (days)</span>
            <input data-testid="announcement-days" type="number" min={1} max={365} value={days} onChange={(e) => { setDays(e.target.value); setUntil(""); }} className={`${inp} mt-1`} />
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-terra">— or until date</span>
            <input data-testid="announcement-until" type="date" value={until} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setUntil(e.target.value)} className={`${inp} mt-1`} />
          </label>
          <button data-testid="announcement-add-btn" onClick={add} disabled={busy} className="flex items-center justify-center gap-1.5 rounded-full bg-terra px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Plus className="h-4 w-4" /> Publish</button>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-dim"><Clock className="h-3.5 w-3.5" /> Will stop showing on: <span data-testid="announcement-preview-end" className="font-semibold text-ink">{fmt(endsAt())}</span></p>
      </div>

      <div className="mt-6 space-y-3">
        {list.length === 0 && <p data-testid="announcement-empty" className="rounded-2xl border border-line bg-white p-5 text-sm text-dim">No announcements yet.</p>}
        {list.map((a, i) => {
          const live = new Date(a.ends_at).getTime() > now;
          return (
            <div key={a.id} data-testid={`announcement-row-${i}`} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4">
              <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${live ? "bg-terra/10 text-terra" : "bg-line text-dim"}`}><Megaphone className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-relaxed text-ink">{a.text}</p>
                <p className="mt-1 text-xs text-dim">
                  <span data-testid={`announcement-status-${i}`} className={`font-bold ${live ? "text-terra" : ""}`}>{live ? "Live" : "Expired"}</span> · {live ? "until" : "ended"} {fmt(a.ends_at)}
                </p>
              </div>
              <button data-testid={`announcement-delete-${i}`} onClick={() => remove(a)} aria-label="Delete announcement" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-terra transition-colors hover:bg-terra hover:text-white"><Trash2 className="h-4 w-4" /></button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
