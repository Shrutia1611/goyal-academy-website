import { useEffect, useMemo, useRef, useState } from "react";
import { UploadCloud, Trash2, ChevronLeft, ChevronRight, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errDetail, photoUrl, isVideo } from "@/lib/api";
import { VideoTile } from "@/components/Photo";
import { refreshPhotos } from "@/hooks/usePhotos";

export const SECTIONS = [
  { id: "banner", label: "Home Banner Carousel (6–7 Photos)", hint: "Auto-playing 3D carousel at the top of Home. Add 6–7 photos; reorder with the arrows — each shows uncropped." },
  { id: "roadmap", label: "Career Counselling Roadmap Images", hint: "Roadmap images shown under 'Career Counselling Roadmap' on the Content page (replaces the old text)." },
  { id: "reviews", label: "Why Students Choose Us (Reviews)", hint: "Review screenshots — shown in the 3D auto-rotating showcase on Home. Add as many as you like." },
  { id: "couple", label: "Founder & Co-Founder Photo", hint: "One photo of them together — top of About Us. Use the caption for their names.", single: true },
  { id: "founder2", label: "Founder Side Photo (Message)", hint: "Photo beside the Message From Founder section.", single: true },
  { id: "gallery", label: "Gallery", video: true, hint: "Photos and videos of the academy — shown in the Gallery section of the Gallery page." },
  { id: "students", label: "Hear It From Our Students", video: true, hint: "Videos of students speaking — first section of the Gallery page." },
  { id: "social", label: "Social Events & Festivals", video: true, hint: "Photos and videos — festival celebrations, Blind School initiative and community moments." },
  { id: "results", label: "Results & Achievements Photos", hint: "Extra photos for the Results and Achievements page." },
  { id: "beyond", label: "Beyond Academics (Sports, Cultural, Competitions)", hint: "Students participating in and winning at extracurricular activities — shown under 'Beyond Academics' on the Results page." },
  { id: "payment_upi", label: "UPI Payment QR", hint: "UPI QR code images — all shown under 'UPI Payment' in the Fees card." },
  { id: "payment_cash", label: "UPI Payment QR (extra)", hint: "Also shown under 'UPI Payment' in the Fees card (Cash / Installments is text-only)." },
  { id: "logo", label: "Site Logo", hint: "One image — replaces the 'S' monogram in the navbar, footer and browser tab (favicon). Square PNG works best.", single: true },
  { id: "fees", label: "Fee Structure Chart", hint: "Upload 1–2 images of the official fee chart. Shown inside the Fee Structure card." },
  { id: "vision", label: "Vision & Director's Message", hint: "2–3 photos shown beside the Director's message (About page + card)." },
  { id: "toppers", label: "Toppers Collages", hint: "Shown in the Moments of Achievement grid on the Results page." },
  { id: "founder", label: "Founder Portrait", hint: "Sunny Sir's portrait — Home hero and About page.", single: true },
  { id: "cofounder", label: "Co-Founder Portrait", hint: "Aayushi Ma'am's portrait — appears on the About page.", single: true },
];

const MAX_EDGE = 1800;
const CHUNK = 4 * 1024 * 1024;
const MAX_VIDEO = 80 * 1024 * 1024;
const VIDEO_RE = /^video\/(mp4|webm|quicktime)$/;

const capturePoster = (file) =>
  new Promise((resolve) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    const done = (blob) => { URL.revokeObjectURL(url); resolve(blob || null); };
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url;
    v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 2); };
    v.onseeked = () => {
      try {
        const c = document.createElement("canvas");
        const scale = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
        c.width = Math.round(v.videoWidth * scale); c.height = Math.round(v.videoHeight * scale);
        c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
        c.toBlob(done, "image/jpeg", 0.82);
      } catch { done(null); }
    };
    v.onerror = () => done(null);
    setTimeout(() => done(null), 8000);
  });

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
      const { data } = await adminApi.get("/photos", { params: { section: section.id, ...(tag && !tag.startsWith("Collage") ? { tag } : {}) } });
      setPhotos(tag && tag.startsWith("Collage") ? data.filter((p) => !p.tag) : data);
    } catch (e) { toast.error(errDetail(e)); } finally { setLoading(false); }
  };
  useEffect(() => { if (!section.tags || tag) load(); }, [section, tag]); // eslint-disable-line react-hooks/exhaustive-deps

  const uploadVideo = async (file, i) => {
    if (file.size > MAX_VIDEO) throw new Error("Video is larger than 80 MB — please trim or compress it first");
    const setPct = (pct) => setQueue((q) => q.map((x, j) => (j === i ? { ...x, pct } : x)));
    const poster = await capturePoster(file);
    const uploadId = crypto.randomUUID();
    const total = Math.ceil(file.size / CHUNK);
    for (let c = 0; c < total; c++) {
      const fd = new FormData();
      fd.append("upload_id", uploadId);
      fd.append("index", String(c));
      fd.append("file", file.slice(c * CHUNK, (c + 1) * CHUNK), "chunk");
      await adminApi.post("/admin/uploads/chunk", fd);
      setPct(Math.round(((c + 1) / total) * 90));
    }
    const fd = new FormData();
    fd.append("upload_id", uploadId);
    fd.append("total_chunks", String(total));
    fd.append("section", section.id);
    fd.append("content_type", file.type);
    if (poster) fd.append("poster", poster, "poster.jpg");
    await adminApi.post("/admin/uploads/complete", fd);
    setPct(100);
  };

  const upload = async (files) => {
    const list = Array.from(files).filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) || (section.video && VIDEO_RE.test(f.type)));
    if (!list.length) return toast.error(section.video ? "Only JPG, PNG, WEBP images or MP4, WEBM, MOV videos are allowed" : "Only JPG, PNG or WEBP images are allowed");
    if (section.single && photos.length + list.length > 1) return toast.error("This slot holds one photo — delete the current one first");
    setQueue(list.map((f) => ({ name: f.name, pct: 0 })));
    let ok = 0;
    for (let i = 0; i < list.length; i++) {
      try {
        if (VIDEO_RE.test(list[i].type)) {
          await uploadVideo(list[i], i);
        } else {
          const file = await compress(list[i]);
          const fd = new FormData();
          fd.append("file", file);
          fd.append("section", section.id);
          if (tag && !tag.startsWith("Collage")) fd.append("tag", tag);
          await adminApi.post("/admin/photos", fd, { onUploadProgress: (ev) => setQueue((q) => q.map((x, j) => (j === i ? { ...x, pct: Math.round((ev.loaded / (ev.total || 1)) * 100) } : x))) });
        }
        ok++;
      } catch (e) {
        if (e?.response?.status === 401) return onAuthError();
        toast.error(`${list[i].name}: ${errDetail(e)}`);
      }
    }
    setQueue([]);
    if (ok) toast.success(`${ok} file${ok > 1 ? "s" : ""} uploaded`);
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
          <input ref={inputRef} data-testid="photo-file-input" type="file" accept={section.video ? "image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp"} multiple={!section.single} className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest text-amber"><UploadCloud className="h-6 w-6" /></div>
          <p className="mt-4 font-display text-base font-bold text-ink">{section.video ? "Drop photos or videos here, or tap to choose" : "Drop photos here or tap to choose"}</p>
          <p className="mt-1 text-xs text-dim">JPG · PNG · WEBP up to 10 MB{section.video ? " · MP4 / MOV / WEBM videos up to 80 MB" : ""} — photos are optimised automatically{section.single ? " · one photo for this slot" : " · select many at once"}</p>
          {queue.length > 0 && (
            <div data-testid="photo-upload-progress" className="mt-6 w-full max-w-sm">
              <div className="h-2 overflow-hidden rounded-full bg-surface"><div className="h-full rounded-full bg-terra transition-all duration-300" style={{ width: `${progress}%` }} /></div>
              <p className="mt-2 text-xs font-semibold text-dim">Uploading {queue.length} file{queue.length > 1 ? "s" : ""} · {progress}%</p>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-dim"><span data-testid="photo-count">{photos.length}</span> {section.video ? "file" : "photo"}{photos.length !== 1 ? "s" : ""} live{tag ? ` · ${tag}` : ""}</p>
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
                  {isVideo(p) ? (
                    <div className="group h-full"><VideoTile p={p} className="h-full [&>img]:h-full [&>img]:object-contain [&>video]:h-full [&>video]:aspect-auto" /></div>
                  ) : (
                    <img src={photoUrl(p)} alt={p.caption || ""} className="h-full w-full object-contain" />
                  )}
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
