import { Reveal, SectionHeading } from "@/components/Reveal";

export const PlaceholderBlock = ({ label = "Content will be added soon.", testid, className = "" }) => (
  <div
    data-testid={testid}
    className={`texture-grain flex min-h-[160px] items-center justify-center rounded-3xl border border-terra/30 bg-ivory px-6 text-center ${className}`}
  >
    <p className="font-display text-lg italic text-forest/50">{label}</p>
  </div>
);

export const PlaceholderSection = ({ id, eyebrow, title, sub, label, testid, light = false }) => (
  <section id={id} data-testid={testid} className={`py-24 ${light ? "bg-forest text-cream" : ""}`}>
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      <SectionHeading light={light} eyebrow={eyebrow} title={title} sub={sub} />
      <Reveal className="mt-12"><PlaceholderBlock label={label} testid={`${testid}-placeholder`} /></Reveal>
    </div>
  </section>
);
