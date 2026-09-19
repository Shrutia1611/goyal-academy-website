import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { CategoryModal } from "@/components/CategoryModal";
import { CATEGORIES } from "@/data/content";
import { tone } from "@/lib/tones";

export default function Explore() {
  const [modal, setModal] = useState(null);
  return (
    <main className="texture-grain">
      <section className="mx-auto max-w-7xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
        <SectionHeading
          eyebrow="The Menu"
          title="Explore Everything at Goyal Academy"
          sub="Seventeen doors into the Academy — fees, results, notes, timings, career maps and more. Every card opens its full story."
        />
        <div className="mt-16 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.id} delay={(i % 3) * 0.08} className="mb-5 break-inside-avoid">
              <button
                data-testid={`explore-tile-${c.id}`}
                onClick={() => setModal(c)}
                className="group relative w-full overflow-hidden rounded-3xl border border-forest/10 bg-white p-7 text-left transition-all duration-400 hover:-translate-y-2 hover:border-terra/50 hover:shadow-[0_35px_70px_-30px_rgba(27,35,64,0.4)]"
              >
                <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl transition-opacity duration-500 group-hover:opacity-100" style={{ background: `${tone(c.tone).hex}22` }} />
                <div className="flex items-start justify-between gap-4">
                  <span className="font-display text-3xl font-semibold text-terra/50 transition-colors duration-300 group-hover:text-terra">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-110 ${tone(c.tone).soft}`}>
                    <c.icon className="h-5 w-5" strokeWidth={1.7} />
                  </div>
                </div>
                <p className="mt-5 font-display text-xl font-semibold leading-snug text-forest">{c.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{c.desc}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-terra">
                  Open <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>
      <CategoryModal category={modal} onClose={() => setModal(null)} />
    </main>
  );
}
