import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, LogOut, Inbox, Images, Link2, Users, ArrowLeft, IndianRupee, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { api, adminApi, getToken, setToken, errDetail } from "@/lib/api";
import { EnquiriesTable } from "@/components/admin/EnquiriesTable";
import { PhotoManager } from "@/components/admin/PhotoManager";
import { SettingsPanel } from "@/components/admin/SettingsPanel";
import { FacultyPanel } from "@/components/admin/FacultyPanel";
import { FeesPanel } from "@/components/admin/FeesPanel";
import { AnnouncementsPanel } from "@/components/admin/AnnouncementsPanel";

const Login = ({ onDone }) => {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const { data } = await api.post("/admin/login", { password: pw });
      setToken(data.token);
      onDone();
    } catch (ex) {
      setErr(errDetail(ex));
    } finally { setBusy(false); }
  };
  return (
    <main className="texture-grain flex min-h-screen items-center justify-center px-5 py-20">
      <motion.form
        data-testid="admin-login-form"
        onSubmit={submit}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm rounded-3xl border border-line bg-white p-8 shadow-[0_30px_80px_-40px_rgba(28,35,51,0.45)]"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-amber"><Lock className="h-5 w-5" /></div>
        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-ink">Admin Access</h1>
        <p className="mt-1 text-sm text-dim">Goyal Academy · private dashboard</p>
        <label className="mt-6 block text-xs font-bold uppercase tracking-[0.18em] text-terra" htmlFor="admin-pw">Password</label>
        <input
          id="admin-pw"
          data-testid="admin-password-input"
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          autoFocus
          className="mt-2 w-full rounded-xl border border-line bg-cream px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-terra"
          placeholder="Enter admin password"
        />
        {err && <p data-testid="admin-login-error" className="mt-3 text-xs font-semibold text-terra">{err}</p>}
        <button data-testid="admin-login-submit" disabled={busy || !pw} className="mt-6 w-full rounded-full bg-forest py-3 text-sm font-bold text-cream transition-all duration-300 hover:bg-[#0F141F] disabled:opacity-50">
          {busy ? "Checking…" : "Enter Dashboard"}
        </button>
        <Link to="/" data-testid="admin-back-home" className="mt-5 flex items-center justify-center gap-1.5 text-xs font-semibold text-dim transition-colors hover:text-terra"><ArrowLeft className="h-3.5 w-3.5" /> Back to website</Link>
      </motion.form>
    </main>
  );
};

const TABS = [
  { id: "enquiries", label: "Enquiries", icon: Inbox },
  { id: "photos", label: "Photos", icon: Images },
  { id: "links", label: "Links & Videos", icon: Link2 },
  { id: "faculty", label: "Faculty", icon: Users },
  { id: "fees", label: "Fees", icon: IndianRupee },
  { id: "announcements", label: "Announcements", icon: Megaphone },
];

const PANELS = {
  enquiries: EnquiriesTable,
  links: SettingsPanel,
  faculty: FacultyPanel,
  fees: FeesPanel,
  announcements: AnnouncementsPanel,
  photos: PhotoManager,
};

export default function Admin() {
  const [authed, setAuthed] = useState(null);
  const [tab, setTab] = useState("photos");

  useEffect(() => {
    if (!getToken()) return setAuthed(false);
    adminApi.get("/admin/me").then(() => setAuthed(true)).catch(() => { setToken(null); setAuthed(false); });
  }, []);

  const logout = () => { setToken(null); setAuthed(false); toast("Logged out"); };

  if (authed === null) return <main className="flex min-h-screen items-center justify-center text-sm text-dim">Loading…</main>;
  if (!authed) return <Login onDone={() => setAuthed(true)} />;

  return (
    <main data-testid="admin-dashboard" className="min-h-screen bg-cream">
      <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest font-display font-bold text-amber">S</div>
            <div className="leading-tight">
              <p className="font-display text-sm font-bold text-ink">Goyal Academy</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-terra">Admin</p>
            </div>
          </div>
          <nav className="flex items-center gap-1 rounded-full border border-line bg-white p-1" aria-label="Admin tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                data-testid={`admin-tab-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${tab === t.id ? "bg-forest text-cream" : "text-dim hover:text-ink"}`}
              >
                <t.icon className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/" data-testid="admin-view-site" className="hidden rounded-full border border-line px-4 py-2 text-xs font-bold text-ink transition-colors hover:border-terra sm:block">View site</Link>
            <button data-testid="admin-logout-btn" onClick={logout} className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-dim transition-colors hover:border-terra hover:text-terra" aria-label="Log out"><LogOut className="h-4 w-4" /></button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        {(() => { const Panel = PANELS[tab] || PhotoManager; return <Panel onAuthError={logout} />; })()}
      </div>
    </main>
  );
}
