import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, ChevronUp, ChevronDown, Save, Camera } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errDetail, photoUrl } from "@/lib/api";
import { loadFaculty } from "@/hooks/useFaculty";
import { refreshPhotos, usePhotos } from "@/hooks/usePhotos";

const inp = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-terra";

const Row = ({ f, i, n, onChange, onMove, onDelete }) => {
  const { first } = usePhotos("faculty", f.id);
  const [draft, setDraft] = useState(f);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  useEffect(() => setDraft(f), [f]);
  const dirty = draft.name !== f.name || draft.subject !== f.subject || draft.qualification !== f.qualification;

  const save = async () => {
    setBusy(true);
    try { await adminApi.put(`/admin/faculty/${f.id}`, { name: draft.name, subject: draft.subject, qualification: draft.qualification }); await onChange(); toast.success("Saved"); }
    catch (e) { toast.error(errDetail(e)); } finally { setBusy(false); }
  };
  const upload = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file); fd.append("section", "faculty"); fd.append("tag", f.id);
    try {
      if (first) await adminApi.delete(`/admin/photos/${first.id}`);
      await adminApi.post("/admin/photos", fd);
      await refreshPhotos(); toast.success("Photo updated");
    } catch (e) { toast.error(errDetail(e)); }
  };

  return (
    <div data-testid={`faculty-admin-row-${i}`} className="grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-[96px_1fr_auto]">
      <button data-testid={`faculty-admin-photo-${i}`} onClick={() => fileRef.current?.click()} className="group relative aspect-square w-24 overflow-hidden rounded-xl bg-surface" aria-label="Change photo">
        {first ? <img src={photoUrl(first)} alt={f.name} className="h-full w-full object-contain" /> : <span className="flex h-full items-center justify-center font-display text-2xl font-bold text-dim">{f.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>}
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-forest/80 py-1 text-[10px] font-bold text-white"><Camera className="h-3 w-3" /> Photo</span>
        <input ref={fileRef} data-testid={`faculty-admin-file-${i}`} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { upload(e.target.files[0]); e.target.value = ""; }} />
      </button>
      <div className="space-y-2">
        <div className="grid gap-2 sm:grid-cols-2">
          <input data-testid={`faculty-admin-name-${i}`} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Name" className={inp} />
          <input data-testid={`faculty-admin-subject-${i}`} value={draft.subject || ""} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} placeholder="Subject (optional)" className={inp} />
        </div>
        <textarea data-testid={`faculty-admin-qual-${i}`} value={draft.qualification || ""} onChange={(e) => setDraft({ ...draft, qualification: e.target.value })} placeholder="Qualifications — one per line" rows={2} className={inp} />
      </div>
      <div className="flex gap-1 sm:flex-col">
        <button data-testid={`faculty-admin-save-${i}`} onClick={save} disabled={!dirty || busy} className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-white disabled:opacity-30" aria-label="Save"><Save className="h-4 w-4" /></button>
        <button data-testid={`faculty-admin-up-${i}`} onClick={() => onMove(i, -1)} disabled={i === 0} className="flex h-9 w-9 items-center justify-center rounded-full border border-line disabled:opacity-30" aria-label="Move up"><ChevronUp className="h-4 w-4" /></button>
        <button data-testid={`faculty-admin-down-${i}`} onClick={() => onMove(i, 1)} disabled={i === n - 1} className="flex h-9 w-9 items-center justify-center rounded-full border border-line disabled:opacity-30" aria-label="Move down"><ChevronDown className="h-4 w-4" /></button>
        <button data-testid={`faculty-admin-delete-${i}`} onClick={() => onDelete(f)} className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-terra hover:bg-terra hover:text-white" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
};

export const FacultyPanel = () => {
  const [list, setList] = useState([]);
  const [draft, setDraft] = useState({ name: "", subject: "", qualification: "" });
  const reload = async () => setList(await loadFaculty(true));
  useEffect(() => { reload(); }, []);

  const add = async () => {
    if (!draft.name.trim()) return toast.error("Name is required");
    try { await adminApi.post("/admin/faculty", draft); setDraft({ name: "", subject: "", qualification: "" }); await reload(); toast.success("Faculty added"); } catch (e) { toast.error(errDetail(e)); }
  };
  const move = async (i, d) => {
    const j = i + d; if (j < 0 || j >= list.length) return;
    const next = [...list]; [next[i], next[j]] = [next[j], next[i]]; setList(next);
    try { await adminApi.patch("/admin/faculty/reorder", { ids: next.map((f) => f.id) }); await reload(); } catch (e) { toast.error(errDetail(e)); }
  };
  const remove = async (f) => {
    if (!window.confirm(`Delete ${f.name} from the faculty list?`)) return;
    try { await adminApi.delete(`/admin/faculty/${f.id}`); await reload(); refreshPhotos(); toast.success("Deleted"); } catch (e) { toast.error(errDetail(e)); }
  };

  return (
    <section data-testid="admin-faculty" className="max-w-4xl">
      <p className="eyebrow">Team</p>
      <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Faculty Management</h2>
      <p className="mt-1 text-sm text-dim">Changes update the Home and About Us faculty lists instantly.</p>
      <div data-testid="faculty-admin-add" className="mt-6 grid gap-2 rounded-2xl border border-terra/30 bg-white p-4 sm:grid-cols-[1fr_1fr_auto]">
        <input data-testid="faculty-add-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="New faculty name" className={inp} />
        <input data-testid="faculty-add-subject" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} placeholder="Subject (optional)" className={inp} />
        <button data-testid="faculty-add-btn" onClick={add} className="flex items-center justify-center gap-1.5 rounded-full bg-terra px-5 py-2 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add</button>
        <textarea data-testid="faculty-add-qual" value={draft.qualification} onChange={(e) => setDraft({ ...draft, qualification: e.target.value })} placeholder="Qualifications — one per line (type manually)" rows={2} className={`${inp} sm:col-span-3`} />
      </div>
      <div className="mt-6 space-y-3">
        {list.map((f, i) => <Row key={f.id} f={f} i={i} n={list.length} onChange={reload} onMove={move} onDelete={remove} />)}
      </div>
    </section>
  );
};
