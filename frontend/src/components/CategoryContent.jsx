import { useState } from "react";
import { ChevronDown, MessageCircle, Phone, Star, ExternalLink, HeartHandshake, CalendarCheck, ZoomIn, IndianRupee } from "lucide-react";
import { PhotoFrame, PhotoGrid, Lightbox } from "@/components/Photo";
import { VisionPhotos } from "@/components/VisionPhotos";
import { usePhotos } from "@/hooks/usePhotos";
import { useSettings, youtubeId } from "@/hooks/useSettings";
import { tone, programTone, programLabel } from "@/lib/tones";
import { CareerFlow } from "@/components/CareerFlow";
import { EnquiryForm } from "@/components/EnquiryForm";
import { GoldDivider } from "@/components/Reveal";
import {
  FEES, FEE_NOTE, TIMINGS, TERMS, COURSES, SYLLABUS, USP, REASONS, FACULTY,
  RESULTS_10, RESULTS_12, ACHIEVERS, EXAM_PATTERN, DRIVE_GROUPS,
  SYLLABUS_OVERLAP, PREP_STRATEGY, PREP_TIP, QUOTES, BRAND,
} from "@/data/content";
import { openWhatsApp, PTM_MSG, DEMO_MSG } from "@/lib/site";

const Stars = ({ n }) => (
  <span className="whitespace-nowrap text-amber" aria-label={n === 0 ? "Not applicable" : `${n} out of 3`}>
    {n === 0 ? <span className="text-charcoal/30">–</span> : "★".repeat(n) + "☆".repeat(3 - n)}
  </span>
);

const Table = ({ head, children }) => (
  <div className="overflow-x-auto rounded-xl border border-forest/10">
    <table className="w-full min-w-[560px] text-left text-sm">
      <thead>
        <tr className="bg-forest text-cream">
          {head.map((h) => <th key={h} className="px-4 py-3 text-xs font-bold uppercase tracking-[0.12em]">{h}</th>)}
        </tr>
      </thead>
      <tbody className="[&_tr:nth-child(even)]:bg-[#FBF7EF] [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_td]:text-charcoal/85">{children}</tbody>
    </table>
  </div>
);

const AccordionItem = ({ title, children, testid }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-forest/10 bg-white">
      <button
        data-testid={testid}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="font-display text-base font-semibold text-forest">{title}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-terra transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`grid transition-all duration-400 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden"><div className="border-t border-terra/20 px-5 py-4">{children}</div></div>
      </div>
    </div>
  );
};

const WaButton = ({ msg, children, testid, gold = true }) => (
  <button
    data-testid={testid}
    onClick={() => openWhatsApp(msg)}
    className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all duration-300 hover:scale-[1.04] ${
      gold ? "bg-terra text-forest shadow-[0_10px_30px_-12px_rgba(14,90,71,0.9)] hover:bg-[#0A4636]" : "bg-forest text-cream hover:bg-[#0F141F]"
    }`}
  >
    <MessageCircle className="h-4 w-4" strokeWidth={2.2} /> {children}
  </button>
);

const FeeChart = () => {
  const { photos } = usePhotos("fees");
  const [idx, setIdx] = useState(null);
  if (!photos.length) return null;
  return (
    <div data-testid="fee-chart">
      <p className="eyebrow">Official Fee Chart</p>
      <div className={`mt-3 grid gap-3 ${photos.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {photos.map((p, i) => (
          <div key={p.id} className="relative">
            <PhotoFrame photo={p} ratio="aspect-[4/3]" rounded="rounded-2xl" alt="Goyal Academy fee structure chart" onClick={() => setIdx(i)} testid={`fee-chart-image-${i}`} />
            <span className="pointer-events-none absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-forest shadow"><ZoomIn className="h-4 w-4" /></span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-dim">Tap the chart to zoom.</p>
      <Lightbox photos={photos} index={idx} onClose={() => setIdx(null)} onIndex={setIdx} />
    </div>
  );
};

const PaymentOptions = () => {
  const a = usePhotos("payment_upi").photos;
  const b = usePhotos("payment_cash").photos;
  const upi = [...a, ...b];
  const [idx, setIdx] = useState(null);
  return (
    <div data-testid="payment-options" className="space-y-4">
      <p className="eyebrow">Payment Options</p>
      <div data-testid="payment-upi" className="rounded-2xl border border-forest/10 bg-white p-4">
        <p className="font-display text-lg font-semibold text-forest">1 · UPI Payment</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {upi.length ? upi.map((p, i) => (
            <PhotoFrame key={p.id} photo={p} ratio="aspect-square" rounded="rounded-xl" alt="UPI payment QR" onClick={() => setIdx(i)} testid={`payment-upi-qr-${i}`} />
          )) : <PhotoFrame ratio="aspect-square" rounded="rounded-xl" label="UPI QR code" icon={IndianRupee} testid="payment-upi-slot" />}
        </div>
        <p className="mt-2 text-xs text-charcoal/55">Scan the QR to pay via any UPI app.</p>
        <Lightbox photos={upi} index={idx} onClose={() => setIdx(null)} onIndex={setIdx} />
      </div>
      <div data-testid="payment-cash" className="rounded-2xl border border-forest/10 bg-white p-4">
        <p className="font-display text-lg font-semibold text-forest">2 · Cash / Installments</p>
        <p className="mt-1 text-sm text-charcoal/70">Cash and installment payments are also accepted — please speak to the management team at the campus.</p>
      </div>
    </div>
  );
};

const FeeBody = () => (
  <div className="space-y-6">
    <FeeChart />
    <Table head={["Class / Course", "Annual Fee (Session 2026–27)"]}>
      {FEES.map((f) => (
        <tr key={f.course}>
          <td className="font-semibold text-forest">{f.course}</td>
          <td>{f.fee}{f.note && <span className="block text-xs text-charcoal/50">{f.note}</span>}</td>
        </tr>
      ))}
    </Table>
    <div className="rounded-xl border border-terra/30 bg-[#EEF2F0] p-5">
      <p className="mt-1 text-xs text-charcoal/60">Fee is valid till 15th March 2027 (for 2026–27 admissions starting 15th March 2026).</p>
    </div>
    <p className="rounded-xl border border-leaf/25 bg-leaf/5 p-5 font-display text-sm italic leading-relaxed text-charcoal/80">"{FEE_NOTE}"</p>
    <PaymentOptions />
    <WaButton msg={DEMO_MSG} testid="fees-demo-btn">Book Demo</WaButton>
  </div>
);

const TimingsBody = () => (
  <div className="space-y-6">
    <Table head={["Class", "Batch Time"]}>
      {TIMINGS.map((t) => (
        <tr key={t.cls} data-testid={`timing-row-${t.cls.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
          <td className="font-semibold text-forest">{t.cls}</td>
          <td>{t.time}</td>
        </tr>
      ))}
    </Table>
  </div>
);

const TermsBody = () => (
  <ol className="space-y-4">
    {TERMS.map((t, i) => (
      <li key={i} className="flex gap-4 rounded-xl border border-forest/10 bg-white p-4">
        <span className="font-display text-lg font-semibold text-terra">{String(i + 1).padStart(2, "0")}</span>
        <p className="text-sm leading-relaxed text-charcoal/80">{t}</p>
      </li>
    ))}
  </ol>
);

const CollageBlock = ({ section, testid }) => {
  const { photos } = usePhotos(section);
  if (!photos.length) return null;
  return <PhotoGrid photos={photos} cols={photos.length > 1 ? "columns-1 sm:columns-2" : "columns-1"} testid={testid} />;
};

const TopperPhoto = ({ name }) => {
  const { first } = usePhotos("toppers", name);
  return <PhotoFrame photo={first} ratio="aspect-square" rounded="rounded-full" initials={name} label={first ? undefined : name} alt={name} className="mx-auto w-28 ring-4 ring-ivory" testid={`topper-photo-${name.toLowerCase().replace(/\s+/g, "-")}`} />;
};

export const ResultsBody = ({ collage = true }) => (
  <div className="space-y-10">
    {collage && <CollageBlock section="toppers" testid="modal-toppers-collage" />}
    <div>
      <p className="eyebrow">Class 12th — Highlights</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {RESULTS_12.map((r) => (
          <div key={r.name} data-testid={`result12-${r.name.toLowerCase().replace(/\s+/g, "-")}`} className="rounded-2xl border border-terra/30 bg-white p-5 text-center shadow-sm">
            <TopperPhoto name={r.name} />
            <p className="mt-4 font-display text-lg font-semibold text-forest">{r.name}</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.15em] text-terra">Highest — {r.highest}</p>
            <ul className="mt-3 space-y-1 text-xs text-charcoal/65">
              {r.scores.map(([s, m]) => <li key={s} className="flex justify-between gap-2"><span>{s}</span><span className="font-bold text-forest">{m}</span></li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
    <div>
      <p className="eyebrow">Class 10th Result 2025 — Congratulations Batch</p>
      <p className="mt-2 text-xs text-charcoal/50">Scores shown as Social Science / Science / Maths (out of 100) where available.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {RESULTS_10.map(([name, score]) => (
          <div key={name} data-testid={`result10-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="rounded-xl border border-forest/10 bg-white px-4 py-3">
            <p className="text-sm font-semibold text-forest">{name}</p>
            <p className="mt-0.5 text-xs font-bold text-terra">{score}</p>
          </div>
        ))}
      </div>
    </div>
    <div>
      <p className="eyebrow">Meet Our Achievers — Commerce with Applied Maths (11th & 12th)</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {ACHIEVERS.map((a) => (
          <span key={a} className="rounded-full border border-terra/35 bg-[#EEF2F0] px-4 py-1.5 text-xs font-semibold text-forest">{a}</span>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-charcoal/55">Mentored by <span className="font-bold text-forest">Smrati Goyal</span> — B.Com Hons, MBA (Financial Management).</p>
    </div>
    <div className="rounded-2xl border border-terra/30 bg-forest p-6 text-cream">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-terra">Founder's Own Milestone</p>
      <p className="mt-3 font-display text-lg leading-snug">MPPSC 2019 — Prelims & Mains Cleared · 2019 Interview Aspirant</p>
      <p className="mt-2 text-sm text-cream/60">Photographed outside the MP Public Service Commission, Indore — proof that our mentorship is lived, not just taught.</p>
    </div>
  </div>
);

export const CareerBody = () => (
  <div className="space-y-10">
    <div>
      <p className="eyebrow">Career Guide — After 12th Commerce</p>
      <p data-testid="career-intro" className="mt-3 font-display text-xl italic leading-relaxed text-forest sm:text-2xl">Endless opportunities await you after 12th Commerce — commerce is not only B.Com + Accountant. Multiple paths, unlimited opportunities.</p>
      <div className="mt-8"><CareerFlow /></div>
      <p data-testid="career-closing" className="mt-5 rounded-xl border border-leaf/25 bg-leaf/5 p-5 font-display text-sm italic leading-relaxed text-charcoal/80">Choose your interest. Build your skills. Stay consistent. Keep growing.</p>
    </div>

    <div>
      <p className="eyebrow">Exam Pattern — IPMAT vs NPAT vs SET vs CUET-UG</p>
      <div className="mt-4">
        <Table head={["", "IPMAT (Indore)", "NMIMS-NPAT", "SET (Symbiosis)", "CUET-UG"]}>
          {EXAM_PATTERN.map((r) => (
            <tr key={r.label}>
              <td className="font-semibold text-forest">{r.label}</td>
              <td>{r.ipmat}</td><td>{r.npat}</td><td>{r.set}</td><td>{r.cuet}</td>
            </tr>
          ))}
        </Table>
      </div>
    </div>

    <div>
      <p className="eyebrow">Syllabus Overlap — Topic Wise</p>
      <p className="mt-2 text-xs text-charcoal/50">★★★ High · ★★ Medium · ★ Low · – Not asked</p>
      <div className="mt-4">
        <Table head={["Topic", "IPMAT", "NPAT", "SET", "CUET GAT"]}>
          {SYLLABUS_OVERLAP.map(([topic, a, b, c, d]) => (
            <tr key={topic}>
              <td className="font-semibold text-forest">{topic}</td>
              <td><Stars n={a} /></td><td><Stars n={b} /></td><td><Stars n={c} /></td><td><Stars n={d} /></td>
            </tr>
          ))}
        </Table>
      </div>
    </div>

    <div className="rounded-2xl border border-terra/30 bg-forest p-6 text-cream">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-terra">Best Preparation Strategy — One Plan, Four Exams</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {PREP_STRATEGY.map((s) => (
          <div key={s.title} className="rounded-xl border border-cream/15 p-4">
            <p className="font-display text-base font-semibold text-terra">{s.title}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-cream/70">{s.desc}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 border-l-2 border-terra pl-4 font-display text-sm italic text-cream/85">Tip: {PREP_TIP}</p>
    </div>
    <WaButton msg="Hi, I'd like to book a Career Counselling session at Goyal Academy." testid="career-counselling-btn">Book a Career Counselling Session</WaButton>
  </div>
);

const DriveCard = ({ group }) => {
  const { driveLinks = {} } = useSettings();
  const url = driveLinks[group];
  const slug = group.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const open = () => {
    openWhatsApp(`Drive access alert: a student just opened the Notes / Sheets drive link for ${group} on the Goyal Academy website.`);
    window.open(url, "_blank", "noopener,noreferrer");
  };
  return (
    <div data-testid={`notes-card-${slug}`} className="glass flex items-center justify-between gap-3 rounded-2xl p-4">
      <p className="font-display text-lg font-semibold text-forest">{group}</p>
      {url ? (
        <button data-testid={`notes-drive-${slug}`} onClick={open} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-terra px-4 py-2 text-xs font-bold text-white transition-transform duration-300 hover:scale-105">
          <ExternalLink className="h-3.5 w-3.5" /> Open Drive
        </button>
      ) : (
        <span data-testid={`notes-pending-${slug}`} className="shrink-0 rounded-full border border-forest/15 px-3 py-1.5 text-[11px] font-semibold text-charcoal/60">Link coming soon</span>
      )}
    </div>
  );
};

export const NotesBody = () => (
  <div className="space-y-8">
    {["Class", "Course"].map((kind) => (
      <div key={kind}>
        <p className="eyebrow">{kind === "Class" ? "Class-wise Notes" : "Course-wise Notes"}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DRIVE_GROUPS.filter((g) => g.kind === kind).map((g) => <DriveCard key={g.group} group={g.group} />)}
        </div>
      </div>
    ))}
    <p className="text-xs text-charcoal/60">Drive access is for enrolled students. Tap a link — a WhatsApp confirmation opens first, then the Drive folder.</p>
  </div>
);

const GalleryBody = () => {
  const { photos, loading } = usePhotos("gallery");
  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-charcoal/70">
        {photos.length ? `${photos.length} moments from classrooms, campuses and celebrations — tap any photo to view it full-screen.` : loading ? "Loading gallery…" : "Our photo gallery is being curated — campus photographs will appear here soon."}
      </p>
      <PhotoGrid photos={photos} cols="columns-2 sm:columns-3" emptyLabel="Life at Goyal Academy" testid="gallery-modal-grid" />
    </div>
  );
};

const SocialBody = () => {
  const { photos } = usePhotos("social");
  return (
  <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2">
    {[
      { title: "Festival Celebrations", desc: "Festivals at the Academy are community bonding events — students, teachers and families celebrating together as one family." },
      { title: "Blind School Initiative", desc: "Our outreach and social-responsibility program — because education also means learning to give back." },
    ].map((s) => (
      <div key={s.title} className="rounded-2xl border border-forest/10 bg-white p-5">
        <div className="flex items-center gap-3">
          <HeartHandshake className="h-5 w-5 text-leaf" strokeWidth={1.8} />
          <p className="font-display text-lg font-semibold text-forest">{s.title}</p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{s.desc}</p>
      </div>
    ))}
    </div>
    <PhotoGrid photos={photos} cols="columns-2 sm:columns-3" emptyLabel="Photo stories from our social work — coming soon" testid="social-modal-grid" />
  </div>
  );
};

export const VideosBody = () => {
  const { videos } = useSettings();
  const ids = videos.map(youtubeId).filter(Boolean);
  return (
  <div className="space-y-6">
    {ids.length > 0 && (
      <div data-testid="video-embeds" className={`grid gap-4 ${ids.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {ids.map((id, i) => (
          <div key={id} data-testid={`video-embed-${i}`} className="overflow-hidden rounded-2xl border border-forest/10 bg-forest shadow-[0_24px_60px_-35px_rgba(28,35,51,0.5)]">
            <iframe
              className="aspect-video w-full"
              src={`https://www.youtube-nocookie.com/embed/${id}`}
              title={`Goyal Academy video ${i + 1}`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        ))}
      </div>
    )}
    <div className="rounded-2xl border border-forest/10 bg-forest p-6 text-center text-cream">
      <p className="font-display text-xl font-semibold">Goyal Academy on YouTube</p>
      <p className="mt-2 text-sm text-cream/60">Concept videos, motivation and classroom moments — new uploads regularly.</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <a data-testid="videos-subscribe-btn" href={BRAND.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-terra px-6 py-3 text-sm font-bold text-forest transition-transform duration-300 hover:scale-105">
          Subscribe on YouTube <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
    {ids.length === 0 && <p className="text-center text-xs text-dim">Featured lesson videos will be embedded here soon — meanwhile, watch everything on our channel.</p>}
  </div>
  );
};

const PtmBody = () => (
  <div className="space-y-5 text-center">
    <p className="font-display text-lg leading-relaxed text-charcoal/80">Parent-Teacher Meetings are how we stay aligned on your child's growth. Book a slot with Sunny Sir — it opens WhatsApp with your request pre-typed.</p>
    <button
      data-testid="ptm-book-btn"
      onClick={() => openWhatsApp(PTM_MSG)}
      className="inline-flex items-center gap-2 rounded-full bg-forest px-8 py-4 text-sm font-bold text-cream transition-all duration-300 hover:scale-[1.04] hover:bg-[#0F141F]"
    >
      <CalendarCheck className="h-4 w-4 text-terra" /> Book a PTM Appointment with Sunny Sir
    </button>
  </div>
);

const VisionBody = () => (
  <div className="space-y-6">
    <VisionPhotos />
    <blockquote className="border-l-2 border-terra pl-5 font-display text-lg italic leading-relaxed text-forest">"{QUOTES.vision}"<footer className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-terra">— Founder, Goyal Academy</footer></blockquote>
    <blockquote className="border-l-2 border-terra pl-5 font-display text-lg italic leading-relaxed text-forest">"{QUOTES.founder}"<footer className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-terra">— Sunny Goyal</footer></blockquote>
    <GoldDivider />
    <p className="text-sm leading-[1.9] text-charcoal/80">{QUOTES.message}</p>
    <p className="text-right font-display text-sm font-semibold text-forest">— Sunny Goyal, Founder</p>
  </div>
);

const UspBody = () => (
  <div className="grid gap-4 sm:grid-cols-2">
    {USP.map((u) => (
      <div key={u.title} className="rounded-2xl border border-terra/25 bg-white p-5">
        <p className="font-display text-lg font-semibold text-forest">{u.title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-charcoal/65">{u.desc}</p>
      </div>
    ))}
  </div>
);

const FacultyBody = () => (
  <div className="space-y-6">
    <CollageBlock section="faculty" testid="modal-faculty-collage" />
    <div className="grid gap-4 sm:grid-cols-2">
      {FACULTY.map((f, i) => (
        <div key={f.name} data-testid={`faculty-card-${f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="flex items-start gap-4 rounded-2xl border border-forest/10 bg-white p-4">
          <span className="font-display text-xl font-semibold text-terra/70">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <p className="font-display text-base font-semibold text-forest">{f.name}</p>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-terra">{f.role}</p>
            <p className="mt-1 text-xs leading-relaxed text-charcoal/60">{f.bio}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const CoursesBody = () => (
  <div className="space-y-3">
    <p className="font-display text-base italic text-charcoal/70">"Hope for Future" — a course for every dream.</p>
    {COURSES.map((c, i) => (
      <div key={i} data-testid={`course-row-${i}`} className="flex flex-col gap-2 rounded-xl border border-forest/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${tone(programTone(c.group + " " + c.detail)).solid}`}>{programLabel(programTone(c.group + " " + c.detail))}</span>
          <p className="font-display text-lg font-semibold text-forest">{c.group}</p>
        </div>
        <p className="text-sm text-charcoal/70">{c.detail}</p>
      </div>
    ))}
    <div className="pt-3"><WaButton msg={DEMO_MSG} testid="courses-demo-btn">Try a 7-Day Demo — ₹2,000</WaButton></div>
  </div>
);

const ReasonsBody = () => (
  <ol className="space-y-3">
    {REASONS.map((r, i) => (
      <li key={r.title} className="flex gap-4 rounded-xl border border-forest/10 bg-white p-4">
        <span className="font-display text-2xl font-semibold text-terra/80">{String(i + 1).padStart(2, "0")}</span>
        <div>
          <p className="font-display text-base font-semibold text-forest">{r.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-charcoal/65">{r.desc}</p>
        </div>
      </li>
    ))}
  </ol>
);

const SyllabusBody = () => (
  <div className="space-y-3">
    <p className="text-sm leading-relaxed text-charcoal/70">Our syllabus follows the school board curriculum, strengthened with concept-first teaching, practice sheets and regular tests. Expand your class group below.</p>
    {SYLLABUS.map((c, i) => (
      <AccordionItem key={i} title={c.group} testid={`syllabus-group-${i}`}>
        <p className="text-sm text-charcoal/70">{c.detail}</p>
        <p className="mt-2 text-xs text-charcoal/50">Detailed chapter plans and test schedules are shared with enrolled students on WhatsApp.</p>
      </AccordionItem>
    ))}
  </div>
);

export const CategoryBody = ({ id }) => {
  switch (id) {
    case "gallery": return <GalleryBody />;
    case "social": return <SocialBody />;
    case "videos": return <VideosBody />;
    case "fees": return <FeeBody />;
    case "terms": return <TermsBody />;
    case "enquiry": return <EnquiryForm compact />;
    case "notes": return <NotesBody />;
    case "ptm": return <PtmBody />;
    case "results": return <ResultsBody />;
    case "vision": return <VisionBody />;
    case "usp": return <UspBody />;
    case "faculty": return <FacultyBody />;
    case "courses": return <CoursesBody />;
    case "reasons": return <ReasonsBody />;
    case "timings": return <TimingsBody />;
    case "syllabus": return <SyllabusBody />;
    case "careers": return <CareerBody />;
    default: return null;
  }
};

export const ContactLine = () => (
  <a data-testid="modal-call-link" href={`tel:+91${BRAND.phones[0]}`} className="inline-flex items-center gap-2 text-sm font-semibold text-forest underline decoration-terra decoration-2 underline-offset-4">
    <Phone className="h-4 w-4 text-terra" /> Prefer to talk? +91 97111 77809
  </a>
);
