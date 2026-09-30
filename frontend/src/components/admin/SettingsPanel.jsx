import { useEffect, useState } from "react";
import { Facebook, Linkedin, Youtube, Plus, Trash2, Save, FolderOpen, MapPin } from "lucide-react";
import { toast } from "sonner";
import { adminApi, errDetail } from "@/lib/api";
import { loadSettings, youtubeId } from "@/hooks/useSettings";
import { DRIVE_GROUPS, CAMPUSES } from "@/data/content";

const Field = ({ icon: Icon, label, value, onChange, placeholder, testid }) => (
  <label className="block">
    <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-terra"><Icon className="h-3.5 w-3.5" /> {label}</span>
    <input data-testid={testid} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-terra" />
  </label>
);

export const SettingsPanel = ({ onAuthError }) => {
  const [s, setS] = useState({ facebook: "", linkedin: "", videos: [], driveLinks: {}, campusMaps: {} });
  const [busy, setBusy] = useState(false);

  useEffect(() => { loadSettings(true).then(setS).catch(() => {}); }, []);

  const setVideo = (i, v) => setS((x) => ({ ...x, videos: x.videos.map((o, j) => (j === i ? v : o)) }));
  const save = async () => {
    const bad = s.videos.filter((v) => v.trim() && !youtubeId(v));
    if (bad.length) return toast.error("One of the video links isn't a valid YouTube URL");
    setBusy(true);
    try {
      const { data } = await adminApi.put("/admin/settings", s);
      setS(data);
      await loadSettings(true);
      toast.success("Saved — live on the website");
    } catch (e) {
      if (e?.response?.status === 401) return onAuthError();
      toast.error(errDetail(e));
    } finally { setBusy(false); }
  };

  return (
    <section data-testid="admin-settings" className="max-w-2xl">
      <p className="eyebrow">Links & Videos</p>
      <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Social links & YouTube videos</h2>
      <p className="mt-1 text-sm text-dim">Paste your page URLs and video links — the website buttons and the Online Videos card update instantly.</p>

      <div className="mt-8 space-y-5 rounded-3xl border border-line bg-white p-6 sm:p-8">
        <Field icon={Facebook} label="Facebook page URL" value={s.facebook} onChange={(v) => setS({ ...s, facebook: v })} placeholder="https://www.facebook.com/yourpage" testid="settings-facebook" />
        <Field icon={Linkedin} label="LinkedIn page URL" value={s.linkedin} onChange={(v) => setS({ ...s, linkedin: v })} placeholder="https://www.linkedin.com/company/yourpage" testid="settings-linkedin" />

        <div>
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-terra"><Youtube className="h-3.5 w-3.5" /> YouTube videos (2–3 recommended)</span>
          <div className="mt-2 space-y-2">
            {s.videos.map((v, i) => (
              <div key={i} className="flex items-center gap-2">
                <input data-testid={`settings-video-${i}`} value={v} onChange={(e) => setVideo(i, e.target.value)} placeholder="https://www.youtube.com/watch?v=…" className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-terra ${v.trim() && !youtubeId(v) ? "border-terra" : "border-line"}`} />
                <button data-testid={`settings-video-remove-${i}`} onClick={() => setS((x) => ({ ...x, videos: x.videos.filter((_, j) => j !== i) }))} aria-label="Remove video" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-dim transition-colors hover:bg-terra/10 hover:text-terra"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            {s.videos.length < 12 && (
              <button data-testid="settings-video-add" onClick={() => setS((x) => ({ ...x, videos: [...x.videos, ""] }))} className="flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs font-bold text-ink transition-colors hover:border-terra"><Plus className="h-3.5 w-3.5" /> Add video link</button>
            )}
          </div>
        </div>

        <div>
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-terra"><FolderOpen className="h-3.5 w-3.5" /> Google Drive links (Notes & Study Material)</span>
          <p className="mt-1 text-xs text-dim">When a student taps a Drive link on the site, a WhatsApp alert opens to Sunny Sir's number before the Drive opens.</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {DRIVE_GROUPS.map((n) => (
              <input key={n.group} data-testid={`settings-drive-${n.group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} value={(s.driveLinks || {})[n.group] || ""} onChange={(e) => setS((x) => ({ ...x, driveLinks: { ...(x.driveLinks || {}), [n.group]: e.target.value } }))} placeholder={`${n.group} — https://drive.google.com/…`} className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-terra" />
            ))}
          </div>
        </div>

        <div>
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-terra"><MapPin className="h-3.5 w-3.5" /> Google Maps links (Visit Us page)</span>
          <p className="mt-1 text-xs text-dim">Paste a Google Maps link for each campus — used by the "Get Directions" button. Paste an embed URL (Share → Embed a map) and the map preview updates too.</p>
          <div className="mt-2 space-y-2">
            {CAMPUSES.map((c) => (
              <label key={c.id} className="block">
                <span className="text-xs font-semibold text-ink">{c.name}</span>
                <input data-testid={`settings-map-${c.id}`} value={(s.campusMaps || {})[c.id] || ""} onChange={(e) => setS((x) => ({ ...x, campusMaps: { ...(x.campusMaps || {}), [c.id]: e.target.value } }))} placeholder="https://maps.app.goo.gl/… or https://www.google.com/maps/embed?…" className="mt-1 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-terra" />
              </label>
            ))}
          </div>
        </div>

        <button data-testid="settings-save" onClick={save} disabled={busy} className="flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-cream transition-colors hover:bg-[#0F141F] disabled:opacity-50"><Save className="h-4 w-4 text-amber" /> {busy ? "Saving…" : "Save changes"}</button>
      </div>
    </section>
  );
};
