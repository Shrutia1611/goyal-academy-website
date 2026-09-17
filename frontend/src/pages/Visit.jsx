import { MapPin, Phone, Navigation, CalendarCheck, MessageCircle } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { SocialWall } from "@/pages/Home";
import { CAMPUSES, BRAND } from "@/data/content";
import { mapsEmbed, mapsDirections, openWhatsApp, PTM_MSG, DEMO_MSG } from "@/lib/site";

const VisitHero = () => (
  <section className="texture-grain pb-16 pt-32 sm:pt-40">
    <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
      <Reveal>
        <p className="eyebrow">Visit Us</p>
        <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-navy sm:text-5xl lg:text-6xl">
          Visit Our Campus — <span className="italic text-gold">Learning Happens Here.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-charcoal/70 sm:text-base">
          Four campuses across Indore, one promise in each — small batches, personal attention, and teachers who know your child's name.
        </p>
      </Reveal>
      <Reveal delay={0.15}>
        <div data-testid="admissions-banner" className="mx-auto mt-10 max-w-2xl rounded-2xl border border-gold/40 bg-[#F9F3DF] px-6 py-4">
          <p className="text-sm font-bold text-navy">Admissions Open for Session 2026–27</p>
          <p className="mt-1 text-xs text-charcoal/60">Starts 15th March 2026 · Limited Seats — Hurry Up!</p>
        </div>
      </Reveal>
    </div>
  </section>
);

const CampusCard = ({ c, i }) => (
  <Reveal delay={(i % 2) * 0.1}>
    <div data-testid={`campus-card-${c.id}`} className="flex h-full flex-col overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-[0_24px_60px_-40px_rgba(11,31,58,0.35)] transition-all duration-300 hover:-translate-y-1.5 hover:border-gold/40">
      <div className="p-7 pb-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-serif text-sm font-bold text-gold">{i + 1}</span>
          <div>
            <h3 className="font-serif text-xl font-semibold text-navy">{c.name}</h3>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">{c.area}</p>
          </div>
        </div>
        <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-charcoal/70">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {c.address}
        </p>
      </div>
      <div className="mx-7 overflow-hidden rounded-2xl border border-navy/10">
        <iframe
          data-testid={`campus-map-${c.id}`}
          title={`Map — ${c.name}`}
          src={mapsEmbed(c.address)}
          loading="lazy"
          className="h-48 w-full"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <div className="flex flex-1 items-end p-7 pt-5">
        <a
          data-testid={`campus-directions-${c.id}`}
          href={mapsDirections(c.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-bold text-cream transition-all duration-300 hover:scale-[1.04] hover:bg-[#071426]"
        >
          <Navigation className="h-4 w-4 text-gold" /> Get Directions
        </a>
      </div>
    </div>
  </Reveal>
);

const ContactBlock = () => (
  <section className="bg-navy py-24 text-cream">
    <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2">
      <div>
        <SectionHeading light align="left" eyebrow="Talk To Us" title="One Call Away From Clarity" sub="Questions about batches, fees or the right fit for your child? Call us — or start a WhatsApp chat instantly." />
        <div className="mt-8 space-y-3">
          {BRAND.phones.map((p) => (
            <a key={p} data-testid={`visit-phone-${p}`} href={`tel:+91${p}`} className="flex w-fit items-center gap-3 text-base font-semibold text-cream transition-colors hover:text-gold">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40"><Phone className="h-4 w-4 text-gold" /></span>
              +91 {p.slice(0, 5)} {p.slice(5)}
            </a>
          ))}
          <p className="pt-2 text-xs text-cream/50">English Grooming Classes: <a data-testid="visit-phone-english" href={`tel:+91${BRAND.englishGroomingPhone}`} className="font-semibold text-gold">+91 94245 62299</a></p>
        </div>
      </div>
      <div className="flex flex-col gap-5">
        <Reveal>
          <button
            data-testid="visit-ptm-btn"
            onClick={() => openWhatsApp(PTM_MSG)}
            className="flex w-full items-center justify-between gap-4 rounded-3xl border border-gold/40 bg-gold/10 p-7 text-left transition-all duration-300 hover:scale-[1.02] hover:bg-gold/20"
          >
            <div>
              <p className="font-serif text-xl font-semibold text-gold">Book a PTM Appointment with Sunny Sir</p>
              <p className="mt-1.5 text-sm text-cream/60">Opens WhatsApp with your request pre-typed — just tap Send.</p>
            </div>
            <CalendarCheck className="h-8 w-8 shrink-0 text-gold" strokeWidth={1.5} />
          </button>
        </Reveal>
        <Reveal delay={0.1}>
          <button
            data-testid="visit-demo-btn"
            onClick={() => openWhatsApp(DEMO_MSG)}
            className="flex w-full items-center justify-between gap-4 rounded-3xl bg-gold p-7 text-left transition-all duration-300 hover:scale-[1.02] hover:bg-[#B38F1F]"
          >
            <div>
              <p className="font-serif text-xl font-semibold text-navy">Book a Free Demo Class</p>
              <p className="mt-1.5 text-sm text-navy/70">₹2,000 · 7 days — experience the teaching before you decide.</p>
            </div>
            <MessageCircle className="h-8 w-8 shrink-0 text-navy" strokeWidth={1.5} />
          </button>
        </Reveal>
      </div>
    </div>
  </section>
);

export default function Visit() {
  return (
    <main>
      <VisitHero />
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {CAMPUSES.map((c, i) => <CampusCard key={c.id} c={c} i={i} />)}
        </div>
      </section>
      <ContactBlock />
      <SocialWall />
    </main>
  );
}
