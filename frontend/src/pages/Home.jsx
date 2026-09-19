import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Mail, CalendarCheck, ArrowUpRight, Quote, ChevronRight, Phone, Instagram, Youtube, ExternalLink } from "lucide-react";
import { PhotoFrame, PhotoGrid } from "@/components/Photo";
import { CollageSlider } from "@/components/CollageSlider";
import { usePhotos } from "@/hooks/usePhotos";
import { useSettings, youtubeId } from "@/hooks/useSettings";
import { Reveal, SectionHeading, GoldDivider } from "@/components/Reveal";
import { Marquee } from "@/components/Marquee";
import { EnquiryForm } from "@/components/EnquiryForm";
import { CategoryModal } from "@/components/CategoryModal";
import { SocialIcons } from "@/components/Footer";
import { CATEGORIES, STATS, RESULTS_12, RESULTS_10, REASONS, FACULTY, QUOTES, BRAND, PROGRAMS } from "@/data/content";
import { tone } from "@/lib/tones";
import { ProgramStack, useCanHover } from "@/components/ProgramStack";
import { openWhatsApp, DEMO_MSG, scrollToId } from "@/lib/site";

const HEADLINE = [
  { text: "Where Concepts" },
  { text: "Become Clear,", gold: true },
  { text: "and Success Becomes" },
  { text: "a Habit.", gold: true },
];

const Counter = ({ to, suffix = "" }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const dur = 1600;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, to]);
  return <span ref={ref}>{val}{suffix}</span>;
};

const HeroTilt = ({ children }) => {
  const ref = useRef(null);
  const canHover = useCanHover();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 120, damping: 18 });
  const onMove = (e) => {
    if (!canHover) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => { mx.set(0); my.set(0); }}
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d", perspective: 900 }}
      className="relative"
    >
      {children}
    </motion.div>
  );
};

export const Collage = ({ section, testid, className = "" }) => {
  const { photos } = usePhotos(section);
  if (!photos.length) return null;
  return (
    <div data-testid={testid} className={className}>
      <PhotoGrid photos={photos} cols={photos.length > 1 ? "columns-1 sm:columns-2" : "columns-1"} testid={`${testid}-grid`} />
    </div>
  );
};

const ProgramChips = () => (
  <motion.div
    data-testid="hero-program-chips"
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.8, delay: 0.95 }}
    className="mt-6 flex flex-wrap gap-2"
  >
    {PROGRAMS.map((p) => {
      const t = tone(p.tone);
      return (
        <span key={p.name} data-testid={`hero-chip-${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${t.soft}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} /> {p.name}
        </span>
      );
    })}
  </motion.div>
);

const Hero = ({ onEnquire, onProgram }) => {
  const { first: founder } = usePhotos("founder");
  return (
  <section data-testid="hero-section" className="texture-grain relative overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-44">
    <div className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-terra/10 blur-3xl" />
    <div className="pointer-events-none absolute -left-40 bottom-0 h-[380px] w-[380px] rounded-full bg-forest/5 blur-3xl" />
    <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
      <div>
        <motion.p
          data-testid="hero-admissions-eyebrow"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="inline-flex items-center gap-2 rounded-full border border-terra/40 bg-[#FBF3DF] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-forest"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-terra" /> Admissions Open · Session 2026–27
        </motion.p>
        <h1 className="mt-7 font-display text-4xl font-bold leading-[1.08] tracking-tight text-forest sm:text-5xl lg:text-[3.8rem]">
          {HEADLINE.map((l, i) => (
            <span key={i} className="block overflow-hidden pb-1">
              <motion.span
                className={`block ${l.gold ? "italic text-terra" : ""}`}
                initial={{ y: "115%" }}
                animate={{ y: 0 }}
                transition={{ delay: 0.25 + i * 0.13, duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              >
                {l.text}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          data-testid="hero-subhead"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.85 }}
          className="mt-6 max-w-xl text-sm leading-relaxed text-charcoal/70 sm:text-base"
        >
          Classes 1st–12th · Commerce · IIT-JEE · NEET · IPMAT/CUET — trusted by hundreds of students across Indore, with a 7:1 student-faculty ratio and batches small enough for every child to be seen.
        </motion.p>
        <ProgramChips />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          className="mt-8 flex flex-wrap items-center gap-4"
        >
          <button
            data-testid="hero-enquire-btn"
            onClick={onEnquire}
            className="flex items-center gap-2 rounded-full bg-forest px-7 py-3.5 text-sm font-bold text-cream shadow-[0_18px_40px_-16px_rgba(27,35,64,0.6)] transition-all duration-300 hover:scale-[1.04] hover:bg-[#131A33]"
          >
            <Mail className="h-4 w-4 text-terra" /> Enquire Now
          </button>
          <button
            data-testid="hero-demo-btn"
            onClick={() => openWhatsApp(DEMO_MSG)}
            className="flex items-center gap-2 rounded-full bg-terra px-7 py-3.5 text-sm font-bold text-forest shadow-[0_18px_40px_-16px_rgba(201,150,43,0.7)] transition-all duration-300 hover:scale-[1.04] hover:bg-[#A87A1E]"
          >
            <CalendarCheck className="h-4 w-4" /> Book Free Demo — ₹2,000 / 7 Days
          </button>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.25 }}
          className="mt-8 font-display text-sm italic text-charcoal/50"
        >
          "An Investment In Knowledge Pays The Best Interest."
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto w-full max-w-sm lg:mb-24"
      >
        <HeroTilt>
          <div className="hero-ring" />
          <PhotoFrame
            photo={founder}
            priority
            ratio="aspect-[4/5]"
            label="Sunny Goyal — Founder & Managing Director"
            alt="Sunny Goyal — Founder & Managing Director"
            className="shadow-[0_40px_90px_-40px_rgba(27,35,64,0.55)]"
            testid="hero-founder-photo"
          />
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.7 }}
            className="absolute -left-5 top-8 rounded-2xl border border-terra/30 bg-cream/80 px-4 py-2.5 shadow-lg backdrop-blur-md"
          >
            <p className="font-display text-lg font-bold text-forest">7:1</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-charcoal/55">Student–Faculty</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.35, duration: 0.7 }}
            className="absolute -right-4 bottom-10 rounded-2xl border border-terra/30 bg-cream/80 px-4 py-2.5 shadow-lg backdrop-blur-md"
          >
            <p className="font-display text-lg font-bold text-forest">MPPSC 2019</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-charcoal/55">Prelims & Mains Cleared</p>
          </motion.div>
        </HeroTilt>
        <div className="mt-12 flex justify-center lg:absolute lg:-bottom-24 lg:-left-20 lg:mt-0 lg:block xl:-left-28">
          <ProgramStack onSelect={onProgram} />
        </div>
      </motion.div>
    </div>
  </section>
  );
};

const StatsStrip = () => (
  <section data-testid="stats-strip" className="bg-forest py-16 [perspective:1200px]">
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-5 sm:px-8 lg:grid-cols-4">
      {STATS.map((s, i) => (
        <motion.div
          key={s.label}
          data-testid={`stat-card-${i}`}
          initial={{ opacity: 0, rotateX: 28, y: 40, z: -80 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0, z: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: "preserve-3d" }}
          className="rounded-3xl border border-white/10 bg-[#252E52] p-6 text-center shadow-[0_1px_2px_rgba(0,0,0,0.2),0_20px_40px_-20px_rgba(0,0,0,0.6)] transition-transform duration-500 hover:-translate-y-1.5"
        >
          <p data-testid={`stat-value-${i}`} className="font-display text-4xl font-semibold text-amber sm:text-5xl">
            {s.count ? <Counter to={parseInt(s.value, 10)} suffix={s.suffix || ""} /> : s.value}
          </p>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">{s.label}</p>
        </motion.div>
      ))}
    </div>
  </section>
);

const CategoryGrid = ({ onOpen }) => (
  <section data-testid="category-grid-section" id="explore" className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
    <SectionHeading
      eyebrow="Explore Everything"
      title="One Academy. Seventeen Ways to Discover It."
      sub="Tap any card — fees, results, notes, timings, career maps and more — everything opens right here."
    />
    <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {CATEGORIES.map((c, i) => (
        <Reveal key={c.id} delay={(i % 4) * 0.07}>
          <button
            data-testid={`category-tile-${c.id}`}
            onClick={() => onOpen(c)}
            className="group flex min-h-[132px] w-full items-start gap-4 rounded-2xl border border-forest/10 bg-white p-5 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-terra/50 hover:shadow-[0_24px_50px_-24px_rgba(27,35,64,0.35)]"
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${tone(c.tone).soft}`}>
              <c.icon className="h-5 w-5" strokeWidth={1.7} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-semibold leading-snug text-forest">{c.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-charcoal/55">{c.desc}</p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-charcoal/25 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-terra" />
          </button>
        </Reveal>
      ))}
    </div>
  </section>
);

const ResultsSnapshot = ({ onViewAll }) => {
  const top10 = RESULTS_10.slice(0, 6);
  return (
    <section data-testid="results-snapshot" id="results" className="bg-[#FBF7EF] py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading align="left" eyebrow="Results & Achievements" title="Class 10th & 12th — Class of 2025" sub="Real students. Real scores. Congratulations to the batch that made us proud." />
          <button data-testid="results-view-all-btn" onClick={onViewAll} className="group flex items-center gap-2 rounded-full border border-forest/20 px-6 py-3 text-sm font-bold text-forest transition-all duration-300 hover:border-terra hover:bg-forest hover:text-terra">
            View Full Results <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
        <Reveal><CollageSlider section="toppers" className="mt-12" /></Reveal>
        <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
          {RESULTS_12.map((r, i) => (
            <Reveal key={r.name} delay={i * 0.1} className="w-[280px] shrink-0 snap-start">
              <div data-testid={`topper-card-${r.name.toLowerCase().replace(/\s+/g, "-")}`} className="h-full rounded-3xl border border-terra/30 bg-white p-6 text-center shadow-[0_24px_60px_-35px_rgba(27,35,64,0.4)] transition-transform duration-300 hover:scale-[1.03]">
                <p className="font-display text-xl font-semibold text-forest">{r.name}</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-terra">Class 12th · Highest {r.highest}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                  {r.scores.map(([s, m]) => (
                    <span key={s} className="rounded-full bg-[#FBF7EF] px-3 py-1 text-[11px] font-semibold text-charcoal/70">{s} {m}</span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
          {top10.map(([name, score], i) => (
            <Reveal key={name} delay={0.3 + i * 0.06} className="w-[220px] shrink-0 snap-start">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-forest/10 bg-white p-6 transition-transform duration-300 hover:scale-[1.03]">
                <div>
                  <p className="font-display text-lg font-semibold text-forest">{name}</p>
                  <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.15em] text-charcoal/45">Class 10th · 2025</p>
                </div>
                <p className="mt-6 font-display text-2xl font-bold text-terra">{score}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

const Reasons = () => (
  <section data-testid="reasons-section" className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
    <SectionHeading eyebrow="Why Goyal Academy" title="Ten Reasons Indore Trusts Us" />
    <div className="mt-14 grid gap-x-14 gap-y-10 md:grid-cols-2">
      {REASONS.map((r, i) => (
        <Reveal key={r.title} delay={(i % 2) * 0.1}>
          <div data-testid={`reason-${i + 1}`} className="group flex gap-6 border-b border-forest/10 pb-8">
            <span className="font-display text-3xl font-semibold text-terra/70 transition-colors duration-300 group-hover:text-terra">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="font-display text-xl font-semibold text-forest">{r.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{r.desc}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

const FacultySpotlight = () => (
  <section data-testid="faculty-spotlight" className="bg-forest py-24 text-cream">
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <SectionHeading light eyebrow="Faculty Spotlight" title="The Mentors Behind the Results" sub="Experienced. Dedicated. Inspiring — teachers who teach with their hearts." />
      <Reveal><Collage section="faculty" testid="faculty-collage" className="mt-14" /></Reveal>
      <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
        {FACULTY.map((f, i) => (
          <Reveal key={f.name} delay={i * 0.07} className="w-[240px] shrink-0 snap-start">
            <div data-testid={`spotlight-${f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="group h-full rounded-3xl border border-cream/10 bg-[#252E52] p-6 transition-colors duration-300 hover:border-terra/40">
              <span className="font-display text-2xl font-semibold text-amber/70">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-4 font-display text-lg font-semibold">{f.name}</p>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.15em] text-terra">{f.role}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const FounderQuote = () => (
  <section data-testid="founder-quote" className="texture-grain py-28">
    <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
      <Reveal>
        <Quote className="mx-auto h-8 w-8 text-terra" strokeWidth={1.4} />
        <blockquote className="mt-8 font-display text-2xl font-medium italic leading-[1.4] text-forest sm:text-3xl lg:text-4xl">
          "{QUOTES.founder}"
        </blockquote>
        <GoldDivider className="mt-10" />
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.3em] text-charcoal/50">Sunny Goyal — Founder, Goyal Academy</p>
      </Reveal>
    </div>
  </section>
);

const Testimonials = () => (
  <section data-testid="testimonials-section" className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
    <SectionHeading eyebrow="Testimonials" title="Words That Keep Us Going" />
    <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
      <Reveal>
        <div data-testid="testimonial-card-1" className="h-full rounded-3xl border border-terra/30 bg-white p-8 shadow-[0_24px_60px_-40px_rgba(27,35,64,0.4)]">
          <Quote className="h-6 w-6 text-terra" strokeWidth={1.5} />
          <p className="mt-5 font-display text-lg italic leading-relaxed text-forest">"{QUOTES.testimonial}"</p>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-charcoal/50">Parent of Tanishk — Student</p>
        </div>
      </Reveal>
      <Reveal delay={0.12}>
        <div data-testid="testimonial-card-2" className="flex h-full flex-col justify-center rounded-3xl bg-forest p-8 text-cream">
          <p className="font-display text-lg italic leading-relaxed text-cream/90">"{QUOTES.testimonialNote}"</p>
          <GoldDivider className="mt-8 w-24" />
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-terra">The Goyal Academy Belief</p>
        </div>
      </Reveal>
    </div>
  </section>
);

export const SocialWall = ({ onGallery, onVideos: onVideosProp }) => {
  const { photos } = usePhotos("gallery");
  const { videos } = useSettings();
  const videoId = videos.map(youtubeId).find(Boolean) || null;
  const [local, setLocal] = useState(null);
  const openGallery = onGallery || (() => setLocal(CATEGORIES.find((c) => c.id === "gallery")));
  const onVideos = onVideosProp || (() => setLocal(CATEGORIES.find((c) => c.id === "videos")));
  return (
  <section data-testid="social-wall" id="gallery" className="bg-surface py-24">
    {!(onGallery && onVideosProp) && <CategoryModal category={local} onClose={() => setLocal(null)} />}
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <SectionHeading eyebrow="Photo Gallery" title="Life at Goyal Academy" sub="Classrooms, celebrations, results and everything in between — follow the journey." />
      <div className="mt-14 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <PhotoGrid photos={photos} limit={6} emptyLabel="Campus photographs arriving soon" testid="home-gallery-grid" />
          <div className="mt-6 flex flex-wrap gap-3">
            {photos.length > 0 && (
              <button data-testid="gallery-view-all-btn" onClick={openGallery} className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-cream transition-all duration-300 hover:scale-[1.04] hover:bg-[#131A33]">
                View Full Gallery · {photos.length} {photos.length === 1 ? "moment" : "moments"} <ArrowUpRight className="h-4 w-4 text-amber" />
              </button>
            )}
            <a
              data-testid="instagram-follow-btn"
              href={BRAND.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-forest/20 px-6 py-3 text-sm font-bold text-forest transition-all duration-300 hover:border-terra hover:text-terra"
            >
              <Instagram className="h-4 w-4" /> Follow — {BRAND.instagramHandle}
            </a>
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div data-testid="home-youtube-card" className="overflow-hidden rounded-3xl bg-forest text-cream">
            {videoId && (
              <iframe
                data-testid="home-video-embed"
                className="aspect-video w-full"
                src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                title="Goyal Academy — featured video"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            )}
            <div className="p-8">
              {!videoId && <Youtube className="h-7 w-7 text-amber" strokeWidth={1.5} />}
              <p className={`font-display text-xl font-semibold ${videoId ? "" : "mt-4"}`}>Goyal Academy on YouTube</p>
              <p className="mt-2 text-sm leading-relaxed text-cream/60">Concept lessons, motivation and campus moments.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a data-testid="youtube-subscribe-btn" href={BRAND.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-terra px-6 py-3 text-sm font-bold text-cream transition-transform duration-300 hover:scale-105">
                  Subscribe <ExternalLink className="h-3.5 w-3.5" />
                </a>
                {videos.length > 1 && (
                  <button data-testid="home-more-videos-btn" onClick={onVideos} className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-6 py-3 text-sm font-bold text-cream transition-colors hover:border-amber hover:text-amber">
                    All {videos.length} videos
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-forest/10 bg-white p-8">
            <p className="font-display text-lg font-semibold text-forest">Find us everywhere</p>
            <p className="mt-1.5 text-sm text-charcoal/60">Instagram · YouTube · Facebook · LinkedIn</p>
            <div className="mt-5"><SocialIcons light={false} /></div>
          </div>
        </div>
      </div>
    </div>
  </section>
  );
};

const EnquirySection = () => (
  <section data-testid="enquiry-section" id="enquiry" className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
    <div className="grid items-center gap-12 lg:grid-cols-2">
      <div>
        <SectionHeading align="left" eyebrow="Enquire Now" title="Thirty Seconds Today. A Stronger Tomorrow." sub="Fill the form — it opens WhatsApp with your enquiry pre-typed. Just tap Send, and our team takes it from there." />
        <div className="mt-8 space-y-3">
          {BRAND.phones.map((p) => (
            <a key={p} data-testid={`enquiry-phone-${p}`} href={`tel:+91${p}`} className="flex w-fit items-center gap-3 text-sm font-semibold text-forest transition-colors hover:text-terra">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-terra/40"><Phone className="h-4 w-4 text-terra" /></span>
              +91 {p.slice(0, 5)} {p.slice(5)}
            </a>
          ))}
        </div>
      </div>
      <Reveal><EnquiryForm /></Reveal>
    </div>
  </section>
);

export default function Home() {
  const [modal, setModal] = useState(null);
  const openCategory = (c) => {
    if (c.id === "enquiry") return scrollToId("enquiry");
    if (c.id === "results") return scrollToId("results");
    setModal(c);
  };
  return (
    <main>
      <Hero onEnquire={() => scrollToId("enquiry")} onProgram={() => setModal(CATEGORIES.find((c) => c.id === "courses"))} />
      <Marquee />
      <StatsStrip />
      <CategoryGrid onOpen={openCategory} />
      <ResultsSnapshot onViewAll={() => setModal(CATEGORIES.find((c) => c.id === "results"))} />
      <Reasons />
      <FacultySpotlight />
      <FounderQuote />
      <Testimonials />
      <SocialWall onGallery={() => setModal(CATEGORIES.find((c) => c.id === "gallery"))} onVideos={() => setModal(CATEGORIES.find((c) => c.id === "videos"))} />
      <EnquirySection />
      <CategoryModal category={modal} onClose={() => setModal(null)} />
    </main>
  );
}
