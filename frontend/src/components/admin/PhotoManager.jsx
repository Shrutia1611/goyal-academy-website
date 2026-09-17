import { useEffect, useMemo, useRef, useState } from "react";
import { UploadCloud, Trash2, ChevronLeft, ChevronRight, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errDetail, photoUrl } from "@/lib/api";
import { refreshPhotos } from "@/hooks/usePhotos";
import { FACULTY, RESULTS_12 } from "@/data/content";

export const SECTIONS = [
  { id: "gallery", label: "Photo Gallery", hint: "Unlimited — classrooms, campus, celebrations, events. Shows on Home & the Gallery card." },
  { id: "social", label: "Social Work", hint: "Festival celebrations, Blind School initiative and community moments." },
  { id: "fees", label: "Fee Structure Chart", hint: "Upload 1–2 images of the official fee chart. Shown inside the Fee Structure card." },
  { id: "vision", label: "Vision & Director's Message", hint: "2–3 photos shown beside the Director's message (About page + card)." },
  { id: "faculty", label: "Teachers / Faculty", hint: "One portrait per teacher — pick the teacher, then upload.", tags: FACULTY.map((f) => f.name) },
  { id: "toppers", label: "Toppers (Class 12th)", hint: "One photo per topper — pick the student, then upload.", tags: RESULTS_12.map((r) => r.name) },
  { id: "founder", label: "Founder Portrait", hint: "Sunny Sir's portrait — appears in the Home hero and About page.", single: true },
  { id: "cofounder", label: "Co-Founder Portrait", hint: "Aayushi Ma'am's portrait — appears on the About page.", single: true },
];

const MAX_EDGE = 1800;
const compress = (file) =>
  new Promise((resolve) => {
    if (file.type === "image/png" && file.size < 1.5 * 1024 * 1024) return resolve(file);
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => { URL.revokeObjectURL(url); resolve(b ? new File([b], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }) : file); }, "image/jpeg", 0.86);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });

export const PhotoManager = ({ onAuthError }) => {
  const [section, setSection] = useState(SECTIONS[0]);
  const [tag, setTag] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState([]);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { setTag(section.tags ? section.tags[0] : null); }, [section]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.get("/photos", { params: { section: section.id, ...(tag ? { tag } : {}) } });
      setPhotos(data);
    } catch (e) { toast.error(errDetail(e)); } finally { setLoading(false); }
  };
  useEffect(() => { if (!section.tags || tag) load(); }, [section, tag]); // eslint-disable-line react-hooks/exhaustive-deps

  const upload = async (files) => {
    const list = Array.from(files).filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type));
    if (!list.length) return toast.error("Only JPG, PNG or WEBP images are allowed");
    if (section.single && photos.length + list.length > 1) return toast.error("This slot holds one photo — delete the current one first");
    setQueue(list.map((f) => ({ name: f.name, pct: 0 })));
    let ok = 0;
    for (let i = 0; i < list.length; i++) {
      try {
        const file = await compress(list[i]);
        const fd = new FormData();
        fd.append("file", file);
        fd.append("section", section.id);
        if (tag) fd.append("tag", tag);
        await adminApi.post("/admin/photos", fd, { onUploadProgress: (ev) => setQueue((q) => q.map((x, j) => (j === i ? { ...x, pct: Math.round((ev.loaded / (ev.total || 1)) * 100) } : x))) });
        ok++;
      } catch (e) {
        if (e?.response?.status === 401) return onAuthError();
        toast.error(`${list[i].name}: ${errDetail(e)}`);
      }
    }
    setQueue([]);
    if (ok) toast.success(`${ok} photo${ok > 1 ? "s" : ""} uploaded`);
    refreshPhotos();
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Remove this photo from the website?")) return;
    try { await adminApi.delete(`/admin/photos/${id}`); setPhotos((p) => p.filter((x) => x.id !== id)); refreshPhotos(); toast.success("Photo removed"); } catch (e) { toast.error(errDetail(e)); }
  };

  const move = async (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= photos.length) return;
    const next = [...photos];
    [next[i], next[j]] = [next[j], next[i]];
    setPhotos(next);
    try { await adminApi.patch("/admin/photos/reorder", { ids: next.map((p) => p.id) }); refreshPhotos(); } catch (e) { toast.error(errDetail(e)); load(); }
  };

  const saveCaption = async (id, caption) => {
    try { await adminApi.patch(`/admin/photos/${id}/caption`, { caption }); refreshPhotos(); } catch (e) { toast.error(errDetail(e)); }
  };

  const progress = useMemo(() => (queue.length ? Math.round(queue.reduce((a, q) => a + q.pct, 0) / queue.length) : 0), [queue]);

  return (
    <section data-testid="admin-photos" className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside>
        <p className="eyebrow">Sections</p>
        <div className="mt-3 flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible no-scrollbar">
          {SECTIONS.map((s) => (
            <button key={s.id} data-testid={`photo-section-${s.id}`} onClick={() => setSection(s)} className={`shrink-0 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition-colors ${section.id === s.id ? "border-forest bg-forest text-cream" : "border-line bg-white text-ink hover:border-terra"}`}>
              {s.label}
            </button>
          ))}
        </div>
      </aside>

      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{section.label}</h2>
        <p className="mt-1 text-sm text-dim">{section.hint}</p>

        {section.tags && (
          <div className="mt-5">
            <label className="text-xs font-bold uppercase tracking-[0.18em] text-terra" htmlFor="photo-tag">Who is this photo of?</label>
            <select id="photo-tag" data-testid="photo-tag-select" value={tag || ""} onChange={(e) => setTag(e.target.value)} className="mt-2 w-full max-w-sm rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-terra">
              {section.tags.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        )}

        <div
          data-testid="photo-dropzone"
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          className={`mt-6 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition-colors ${drag ? "border-terra bg-terra/5" : "border-line bg-white hover:border-terra/60"}`}
        >
          <input ref={inputRef} data-testid="photo-file-input" type="file" accept="image/jpeg,image/png,image/webp" multiple={!section.single} className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest text-amber"><UploadCloud className="h-6 w-6" /></div>
          <p className="mt-4 font-display text-base font-bold text-ink">Drop photos here or tap to choose</p>
          <p className="mt-1 text-xs text-dim">JPG · PNG · WEBP · up to 10 MB each — photos are optimised automatically{section.single ? " · one photo for this slot" : " · select many at once"}</p>
          {queue.length > 0 && (
            <div data-testid="photo-upload-progress" className="mt-6 w-full max-w-sm">
              <div className="h-2 overflow-hidden rounded-full bg-surface"><div className="h-full rounded-full bg-terra transition-all duration-300" style={{ width: `${progress}%` }} /></div>
              <p className="mt-2 text-xs font-semibold text-dim">Uploading {queue.length} photo{queue.length > 1 ? "s" : ""} · {progress}%</p>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-dim"><span data-testid="photo-count">{photos.length}</span> photo{photos.length !== 1 ? "s" : ""} live{tag ? ` · ${tag}` : ""}</p>
          {photos.length > 1 && <p className="text-xs text-dim">Use ‹ › to reorder — first photo shows first</p>}
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-dim">Loading…</p>
        ) : photos.length === 0 ? (
          <div data-testid="photo-empty" className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-white p-5 text-sm text-dim"><ImagePlus className="h-5 w-5 text-terra" /> No photos here yet — upload above and they appear on the website instantly.</div>
        ) : (
          <div data-testid="photo-admin-grid" className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {photos.map((p, i) => (
              <div key={p.id} data-testid={`photo-admin-item-${i}`} className="group overflow-hidden rounded-2xl border border-line bg-white">
                <div className="relative aspect-square overflow-hidden bg-surface">
                  <img src={photoUrl(p)} alt={p.caption || ""} className="h-full w-full object-cover" />
                  <div className="absolute inset-x-0 top-0 flex justify-between p-2">
                    <div className="flex gap-1">
                      <button data-testid={`photo-move-left-${i}`} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier" className="flex h-7 w-7 items-center justify-center rounded-full bg-cream/90 text-ink shadow disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
                      <button data-testid={`photo-move-right-${i}`} onClick={() => move(i, 1)} disabled={i === photos.length - 1} aria-label="Move later" className="flex h-7 w-7 items-center justify-center rounded-full bg-cream/90 text-ink shadow disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
                    </div>
                    <button data-testid={`photo-delete-${i}`} onClick={() => remove(p.id)} aria-label="Delete photo" className="flex h-7 w-7 items-center justify-center rounded-full bg-cream/90 text-terra shadow transition-colors hover:bg-terra hover:text-cream"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <input
                  data-testid={`photo-caption-${i}`}
                  defaultValue={p.caption || ""}
                  placeholder="Add a caption (optional)"
                  onBlur={(e) => e.target.value !== (p.caption || "") && saveCaption(p.id, e.target.value)}
                  className="w-full border-t border-line bg-transparent px-3 py-2 text-xs outline-none placeholder:text-dim/60 focus:bg-cream"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
