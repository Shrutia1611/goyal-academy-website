import { BadgeCheck, HeartHandshake, MessageCircle } from "lucide-react";
import { PhotoFrame, PhotoGrid } from "@/components/Photo";
import { VisionPhotos } from "@/components/VisionPhotos";
import { usePhotos } from "@/hooks/usePhotos";
import { Reveal, SectionHeading, GoldDivider } from "@/components/Reveal";
import { Marquee } from "@/components/Marquee";
import { SocialIcons } from "@/components/Footer";
import { FOUNDER, QUOTES, MILESTONES, FACULTY, USP } from "@/data/content";
import { openWhatsApp, DEMO_MSG } from "@/lib/site";

const AboutHero = () => (
  <section className="texture-grain relative overflow-hidden pb-20 pt-32 sm:pt-40">
    <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
      <Reveal>
        <p className="eyebrow">About Us</p>
        <h1 className="mt-5 font-display text-4xl font-bold leading-[1.12] tracking-tight text-forest sm:text-5xl lg:text-6xl">
          "An Investment In Knowledge <span className="italic text-terra">Pays The Best Interest."</span>
        </h1>
        <GoldDivider className="mt-10" />
        <p className="mt-8 text-sm leading-relaxed text-charcoal/70 sm:text-base">
          Goyal Academy is a family-run institute in Indore where concepts come first, batches stay small, and every student is known by name — from Class 1st foundations to IIT-JEE, NEET and IPMAT dreams.
        </p>
      </Reveal>
    </div>
  </section>
);

const FounderPhoto = () => {
  const { first } = usePhotos("founder");
  return <PhotoFrame photo={first} ratio="aspect-[4/5]" label="Sunny Goyal — Founder" alt="Sunny Goyal — Founder" testid="about-founder-photo" />;
};

const FounderStory = () => (
  <section data-testid="founder-story" className="bg-forest py-24 text-cream">
    <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
      <Reveal>
        <div className="relative mx-auto max-w-sm">
          <div className="hero-ring" />
          <FounderPhoto />
        </div>
      </Reveal>
      <div>
        <Reveal>
          <p className="eyebrow">The Founder's Story</p>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-cream sm:text-4xl">{FOUNDER.name}</h2>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.25em] text-terra">{FOUNDER.title}</p>
          <p className="mt-1 font-display text-sm italic text-cream/60">{FOUNDER.line}</p>
          <p className="mt-6 text-sm leading-[1.9] text-cream/75 sm:text-base">{FOUNDER.bio}</p>
        </Reveal>
        <div className="mt-8 flex flex-wrap gap-2.5">
          {FOUNDER.badges.map((b, i) => (
            <Reveal key={b} delay={i * 0.06}>
              <span data-testid={`founder-badge-${i}`} className="inline-flex items-center gap-1.5 rounded-full border border-terra/40 bg-terra/10 px-4 py-1.5 text-xs font-semibold text-terra">
                <BadgeCheck className="h-3.5 w-3.5" /> {b}
              </span>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <blockquote className="mt-10 border-l-2 border-terra pl-5 font-display text-lg italic leading-relaxed text-cream/90">
            "{QUOTES.vision}"
          </blockquote>
        </Reveal>
      </div>
    </div>
  </section>
);

const CoFounderPhoto = () => {
  const { first } = usePhotos("cofounder");
  return <PhotoFrame photo={first} ratio="aspect-[4/3]" label="Aayushi Goyal — Co-Founder" alt="Aayushi Goyal — Co-Founder" testid="about-cofounder-photo" />;
};

const CoFounder = () => (
  <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
    <div className="grid items-center gap-12 lg:grid-cols-2">
      <div className="order-2 lg:order-1">
        <SectionHeading align="left" eyebrow="Co-Founder" title="Aayushi Goyal" sub="A fashion designer by training, Aayushi Ma'am brings warmth, creativity and discipline to the Academy's culture — the steady hand behind the experience every student and parent feels." />
        <p className="mt-6 font-display text-sm italic text-charcoal/60">"Learning, Growing, Achieving Together."</p>
      </div>
      <Reveal className="order-1 lg:order-2">
        <CoFounderPhoto />
      </Reveal>
    </div>
  </section>
);

const VisionMission = () => (
  <section className="bg-surface py-24">
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      <SectionHeading eyebrow="Vision · Mission · Philosophy" title="What We Believe" />
      <Reveal><VisionPhotos className="mt-14" /></Reveal>
      <div className="mt-14 space-y-10">
        {[
          { n: "01", q: QUOTES.founder, by: "Sunny Goyal — on teaching" },
          { n: "02", q: QUOTES.vision, by: "Founder, Goyal Academy — on guidance" },
          { n: "03", q: QUOTES.philosophy, by: "Our Philosophy" },
        ].map((v, i) => (
          <Reveal key={v.n} delay={i * 0.08}>
            <div data-testid={`vision-block-${v.n}`} className="flex gap-6 rounded-3xl border border-forest/10 bg-white p-8 sm:gap-10 sm:p-10">
              <span className="font-display text-4xl font-semibold text-terra/50 sm:text-5xl">{v.n}</span>
              <div>
                <p className="font-display text-lg italic leading-[1.7] text-forest sm:text-xl">"{v.q}"</p>
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-terra">{v.by}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.15}>
        <div className="mt-12 rounded-3xl border border-terra/30 bg-forest p-8 text-cream sm:p-10">
          <p className="eyebrow">The Founder's Message</p>
          <p className="mt-5 text-sm leading-[2] text-cream/80 sm:text-base">{QUOTES.message}</p>
          <p className="mt-6 font-display text-base font-semibold text-terra">— Sunny Goyal, Founder</p>
        </div>
      </Reveal>
    </div>
  </section>
);

const Journey = () => (
  <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
    <SectionHeading eyebrow="Our Journey" title="From One Room to Four Campuses" sub="Every milestone was built the same way — one student, one concept, one result at a time." />
    <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {MILESTONES.map((m, i) => (
        <Reveal key={m.title} delay={i * 0.1}>
          <div data-testid={`milestone-${i + 1}`} className="group flex h-full flex-col rounded-3xl border border-forest/10 bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:border-terra/50 hover:shadow-[0_30px_60px_-35px_rgba(44,62,53,0.4)]">
            <span className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-terra">{m.year}</span>
            <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-forest">{m.title}</h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal/60">{m.desc}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

const FacultyCard = ({ f }) => {
  const { first } = usePhotos("faculty", f.name);
  return (
    <div data-testid={`about-faculty-${f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="group h-full rounded-3xl border border-cream/10 bg-[#364B41] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-terra/40">
      <PhotoFrame photo={first} ratio="aspect-square" rounded="rounded-2xl" initials={f.name} alt={f.name} testid={`about-faculty-photo-${f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} />
      <p className="mt-5 font-display text-lg font-semibold">{f.name}</p>
      <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.15em] text-amber">{f.role}</p>
      <p className="mt-2 text-xs leading-relaxed text-cream/55">{f.bio}</p>
    </div>
  );
};

const FacultyGrid = () => (
  <section data-testid="about-faculty" className="bg-forest py-24 text-cream">
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <SectionHeading light eyebrow="Meet The Faculty" title="Teachers Who Teach With Their Hearts" />
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FACULTY.map((f, i) => (
          <Reveal key={f.name} delay={(i % 4) * 0.08}>
            <FacultyCard f={f} />
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const UspSection = () => (
  <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
    <SectionHeading eyebrow="Our USP" title="Why We're Different" />
    <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {USP.map((u, i) => (
        <Reveal key={u.title} delay={(i % 3) * 0.08}>
          <div className="h-full rounded-3xl border border-terra/25 bg-[#F8EBE3] p-7 transition-transform duration-300 hover:scale-[1.02]">
            <span className="font-display text-2xl font-semibold text-terra/70">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-3 font-display text-xl font-semibold text-forest">{u.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{u.desc}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

const GivingBack = () => {
  const { photos } = usePhotos("social");
  return (
  <section data-testid="giving-back" className="bg-leaf/[0.06] py-24">
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <SectionHeading eyebrow="Giving Back" title="Social Responsibility" sub="Education shapes character — and character shows in how we celebrate and how we serve." />
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {[
          { title: "Festival Celebrations", desc: "Community bonding events at the Academy — students, teachers and families celebrating every festival together, as one family." },
          { title: "Blind School Initiative", desc: "Our outreach program with a local blind school — students learning early that success means lifting others with you." },
        ].map((s, i) => (
          <Reveal key={s.title} delay={i * 0.1}>
            <div className="h-full rounded-3xl border border-leaf/20 bg-white p-8">
              <HeartHandshake className="h-7 w-7 text-leaf" strokeWidth={1.5} />
              <h3 className="mt-4 font-display text-2xl font-semibold text-forest">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/65">{s.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-8">
        <PhotoGrid photos={photos} cols="columns-2 sm:columns-3 lg:columns-4" emptyLabel="Photo stories from our social work — coming soon" testid="about-social-grid" />
      </Reveal>
      <Reveal delay={0.2}>
        <div className="mt-14 flex flex-col items-center gap-5 rounded-3xl bg-forest p-10 text-center text-cream">
          <p className="font-display text-2xl font-semibold sm:text-3xl">Come see the difference in person.</p>
          <button data-testid="about-demo-btn" onClick={() => openWhatsApp(DEMO_MSG)} className="flex items-center gap-2 rounded-full bg-terra px-7 py-3.5 text-sm font-bold text-forest transition-all duration-300 hover:scale-105 hover:bg-[#A9401B]">
            <MessageCircle className="h-4 w-4" /> Book a Free Demo Class
          </button>
          <SocialIcons />
        </div>
      </Reveal>
    </div>
  </section>
  );
};

export default function About() {
  return (
    <main>
      <AboutHero />
      <Marquee />
      <FounderStory />
      <CoFounder />
      <VisionMission />
      <Journey />
      <FacultyGrid />
      <UspSection />
      <GivingBack />
    </main>
  );
}
