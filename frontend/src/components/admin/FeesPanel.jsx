import { useEffect, useState } from "react";
import { Plus, Trash2, Save, ChevronUp, ChevronDown, IndianRupee } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errDetail } from "@/lib/api";
import { loadSettings } from "@/hooks/useSettings";

const inp = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-terra";

export const FeesPanel = ({ onAuthError }) => {
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { loadSettings(true).then(setS).catch(() => {}); }, []);

  const setRow = (i, k, v) => setS((x) => ({ ...x, fees: x.fees.map((r, j) => (j === i ? { ...r, [k]: v } : r)) }));
  const move = (i, d) => setS((x) => {
    const j = i + d; if (j < 0 || j >= x.fees.length) return x;
    const fees = [...x.fees]; [fees[i], fees[j]] = [fees[j], fees[i]];
    return { ...x, fees };
  });
  const save = async () => {
    if (s.fees.some((r) => !r.course.trim() || !r.fee.trim())) return toast.error("Every row needs a class/course and a fee");
    setBusy(true);
    try {
      const { data } = await adminApi.put("/admin/settings", s);
      setS(data);
      await loadSettings(true);
      toast.success("Fees saved — live on the website");
    } catch (e) {
      if (e?.response?.status === 401) return onAuthError();
      toast.error(errDetail(e));
    } finally { setBusy(false); }
  };

  if (!s) return <p className="text-sm text-dim">Loading…</p>;
  return (
    <section data-testid="admin-fees" className="max-w-3xl">
      <p className="eyebrow">Fees</p>
      <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Fee Structure</h2>
      <p className="mt-1 text-sm text-dim">Edit the fee table shown inside the Fees card on Home. Add, remove or reorder rows any time.</p>

      <div className="mt-8 space-y-3 rounded-3xl border border-line bg-white p-6 sm:p-8">
        <div className="hidden grid-cols-[1fr_140px_1fr_auto] gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-terra sm:grid"><span>Class / Course</span><span>Fee</span><span>Note (optional)</span><span /></div>
        {s.fees.map((r, i) => (
          <div key={i} data-testid={`fee-admin-row-${i}`} className="grid gap-2 rounded-2xl border border-line p-3 sm:grid-cols-[1fr_140px_1fr_auto] sm:border-0 sm:p-0">
            <input data-testid={`fee-admin-course-${i}`} value={r.course} onChange={(e) => setRow(i, "course", e.target.value)} placeholder="Class 7" className={inp} />
            <input data-testid={`fee-admin-fee-${i}`} value={r.fee} onChange={(e) => setRow(i, "fee", e.target.value)} placeholder="₹45,000" className={inp} />
            <input data-testid={`fee-admin-note-${i}`} value={r.note || ""} onChange={(e) => setRow(i, "note", e.target.value)} placeholder="e.g. 2-year course fee" className={inp} />
            <div className="flex gap-1">
              <button data-testid={`fee-admin-up-${i}`} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="flex h-9 w-9 items-center justify-center rounded-full border border-line disabled:opacity-30"><ChevronUp className="h-4 w-4" /></button>
              <button data-testid={`fee-admin-down-${i}`} onClick={() => move(i, 1)} disabled={i === s.fees.length - 1} aria-label="Move down" className="flex h-9 w-9 items-center justify-center rounded-full border border-line disabled:opacity-30"><ChevronDown className="h-4 w-4" /></button>
              <button data-testid={`fee-admin-delete-${i}`} onClick={() => setS((x) => ({ ...x, fees: x.fees.filter((_, j) => j !== i) }))} aria-label="Remove row" className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-terra hover:bg-terra hover:text-white"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        <button data-testid="fee-admin-add" onClick={() => setS((x) => ({ ...x, fees: [...x.fees, { course: "", fee: "", note: "" }] }))} className="flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs font-bold text-ink transition-colors hover:border-terra"><Plus className="h-3.5 w-3.5" /> Add row</button>

        <label className="block pt-4">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-terra">Validity line</span>
          <input data-testid="fee-admin-validity" value={s.feeValidity || ""} onChange={(e) => setS({ ...s, feeValidity: e.target.value })} className={`${inp} mt-2`} />
        </label>
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-terra">Empathy note (shown in italics)</span>
          <textarea data-testid="fee-admin-note" value={s.feeNote || ""} onChange={(e) => setS({ ...s, feeNote: e.target.value })} rows={3} className={`${inp} mt-2`} />
        </label>

        <button data-testid="fee-admin-save" onClick={save} disabled={busy} className="mt-2 flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-cream transition-colors hover:bg-[#0F141F] disabled:opacity-50"><Save className="h-4 w-4 text-amber" /> {busy ? "Saving…" : "Save fees"}</button>
      </div>
      <p className="mt-4 flex items-center gap-1.5 text-xs text-dim"><IndianRupee className="h-3.5 w-3.5" /> Fee chart images are managed under Photos → Fee Structure Chart.</p>
    </section>
  );
};
