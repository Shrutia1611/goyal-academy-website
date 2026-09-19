import { useEffect, useMemo, useState } from "react";
import { Search, Download, Trash2, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errDetail } from "@/lib/api";
import { waLink } from "@/lib/site";

const STATUSES = ["new", "contacted", "admitted", "closed"];
const STATUS_STYLE = {
  new: "bg-terra/10 text-terra border-terra/30",
  contacted: "bg-amber/15 text-[#8a5a00] border-amber/40",
  admitted: "bg-leaf/10 text-leaf border-leaf/30",
  closed: "bg-surface text-dim border-line",
};

const fmt = (ts) => new Date(ts).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const EnquiriesTable = ({ onAuthError }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");

  const load = async () => {
    try {
      const { data } = await adminApi.get("/admin/enquiries");
      setRows(data);
    } catch (e) {
      if (e?.response?.status === 401) return onAuthError();
      toast.error(errDetail(e));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => (status === "all" || (r.status || "new") === status) && (!s || [r.name, r.cls, r.school, r.subject, r.contact].join(" ").toLowerCase().includes(s)));
  }, [rows, q, status]);

  const setRowStatus = async (id, st) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status: st } : r)));
    try { await adminApi.patch(`/admin/enquiries/${id}`, { status: st }); } catch (e) { toast.error(errDetail(e)); load(); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this enquiry permanently?")) return;
    try { await adminApi.delete(`/admin/enquiries/${id}`); setRows((rs) => rs.filter((r) => r.id !== id)); toast.success("Enquiry deleted"); } catch (e) { toast.error(errDetail(e)); }
  };

  const exportCsv = () => {
    const head = ["Name", "Class", "School", "Subject", "Contact", "Status", "Date"];
    const lines = filtered.map((r) => [r.name, r.cls, r.school || "", r.subject, r.contact, r.status || "new", fmt(r.timestamp)].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const blob = new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `goyal-academy-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const counts = useMemo(() => STATUSES.reduce((acc, s) => ({ ...acc, [s]: rows.filter((r) => (r.status || "new") === s).length }), {}), [rows]);

  return (
    <section data-testid="admin-enquiries">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Leads</p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Enquiries</h2>
          <p className="mt-1 text-sm text-dim"><span data-testid="enquiries-total">{rows.length}</span> total · <span data-testid="enquiries-new">{counts.new}</span> new</p>
        </div>
        <button data-testid="enquiries-export-btn" onClick={exportCsv} disabled={!filtered.length} className="flex items-center gap-2 self-start rounded-full border border-line bg-white px-5 py-2.5 text-xs font-bold text-ink transition-colors hover:border-terra disabled:opacity-40">
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5">
          <Search className="h-4 w-4 text-dim" />
          <input data-testid="enquiries-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, class, subject, phone…" className="w-full bg-transparent text-sm outline-none" />
        </label>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {["all", ...STATUSES].map((s) => (
            <button key={s} data-testid={`enquiries-filter-${s}`} onClick={() => setStatus(s)} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold capitalize transition-colors ${status === s ? "border-forest bg-forest text-cream" : "border-line bg-white text-dim hover:text-ink"}`}>
              {s}{s !== "all" && <span className="ml-1 opacity-60">{counts[s]}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white">
        {loading ? (
          <p className="p-10 text-center text-sm text-dim">Loading enquiries…</p>
        ) : filtered.length === 0 ? (
          <p data-testid="enquiries-empty" className="p-10 text-center text-sm text-dim">No enquiries match.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] text-left text-sm">
              <thead>
                <tr className="bg-surface text-[11px] font-bold uppercase tracking-[0.14em] text-dim">
                  <th className="px-5 py-3">Student</th><th className="px-5 py-3">Class</th><th className="px-5 py-3">School</th><th className="px-5 py-3">Subject</th><th className="px-5 py-3">Contact</th><th className="px-5 py-3">Received</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} data-testid={`enquiry-row-${r.id}`} className="border-t border-line align-middle transition-colors hover:bg-cream">
                    <td className="px-5 py-3.5 font-display font-semibold text-ink">{r.name}</td>
                    <td className="px-5 py-3.5 text-ink/80">{r.cls}</td>
                    <td className="px-5 py-3.5 text-ink/80">{r.school || "—"}</td>
                    <td className="px-5 py-3.5 text-ink/80">{r.subject}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ink">{r.contact}</span>
                        <a data-testid={`enquiry-wa-${r.id}`} href={waLink(`Hi ${r.name}, this is Goyal Academy regarding your enquiry for ${r.subject} (Class ${r.cls}).`).replace(/wa\.me\/\d+/, `wa.me/91${r.contact}`)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex h-7 w-7 items-center justify-center rounded-full bg-leaf/10 text-leaf transition-colors hover:bg-leaf hover:text-cream"><MessageCircle className="h-3.5 w-3.5" /></a>
                        <a data-testid={`enquiry-call-${r.id}`} href={`tel:+91${r.contact}`} aria-label="Call" className="flex h-7 w-7 items-center justify-center rounded-full bg-forest/10 text-forest transition-colors hover:bg-forest hover:text-cream"><Phone className="h-3.5 w-3.5" /></a>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-dim">{fmt(r.timestamp)}</td>
                    <td className="px-5 py-3.5">
                      <select data-testid={`enquiry-status-${r.id}`} value={r.status || "new"} onChange={(e) => setRowStatus(r.id, e.target.value)} className={`rounded-full border px-3 py-1.5 text-xs font-bold capitalize outline-none ${STATUS_STYLE[r.status || "new"]}`}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-3.5">
                      <button data-testid={`enquiry-delete-${r.id}`} onClick={() => remove(r.id)} aria-label="Delete" className="flex h-8 w-8 items-center justify-center rounded-full text-dim transition-colors hover:bg-terra/10 hover:text-terra"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
