import { Trophy, Music, Dumbbell, Users } from "lucide-react";
import { Reveal, SectionHeading, PageTitle } from "@/components/Reveal";
import { PhotoGrid } from "@/components/Photo";
import { ResultsBody } from "@/components/CategoryContent";
import { usePhotos } from "@/hooks/usePhotos";

const PageHero = () => (
  <section className="texture-grain pb-14 pt-36 sm:pt-44">
    <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
      <Reveal>
        <p className="eyebrow">Class of 2025</p>
        <PageTitle testid="results-heading">Results and Achievements</PageTitle>
      </Reveal>
    </div>
  </section>
);

const MorePhotos = () => {
  const { photos } = usePhotos("results");
  const { photos: toppers } = usePhotos("toppers");
  return (
    <section data-testid="results-more-section" className="pb-4">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading align="left" eyebrow="Gallery" title="Moments of Achievement" />
        <Reveal className="mt-10">
          <PhotoGrid photos={[...toppers, ...photos]} cols="columns-2 sm:columns-3 lg:columns-4" showCaptions={false} emptyLabel="Achievement photos will be added here soon." emptyRatio="aspect-[16/6]" testid="results-photos-grid" />
        </Reveal>
      </div>
    </section>
  );
};

const BEYOND_TEXT = "At Goyal Academy, we believe that success goes beyond the classroom. Our students actively participate in sports, cultural activities, competitions and various extracurricular pursuits — building confidence, discipline, leadership and teamwork along the way.";
const BEYOND_PILLS = [
  { icon: Dumbbell, label: "Sports", tone: "teal" },
  { icon: Music, label: "Cultural", tone: "violet" },
  { icon: Trophy, label: "Competitions", tone: "gold" },
  { icon: Users, label: "Teamwork", tone: "berry" },
];

const BeyondAcademics = () => {
  const { photos } = usePhotos("beyond");
  return (
    <section id="beyond" data-testid="beyond-section" className="bg-ivory py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="tone-card tone-violet rounded-[2rem] p-8 sm:p-12">
            <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <p className="eyebrow !text-sm">Beyond Academics</p>
                <h2 data-testid="beyond-heading" className="mt-3 font-display text-4xl font-bold leading-[1.1] tracking-tight text-forest sm:text-5xl lg:text-6xl">Beyond Academics</h2>
                <p data-testid="beyond-subheading" className="mt-3 font-display text-xl italic text-terra sm:text-2xl">Celebrating Talent, Passion & Achievement</p>
                <p data-testid="beyond-text" className="mt-6 max-w-2xl text-sm leading-[1.9] text-charcoal/80 sm:text-base">{BEYOND_TEXT}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {BEYOND_PILLS.map((p, i) => (
                  <div key={p.label} data-testid={`beyond-pill-${i}`} className={`tone-card tone-${p.tone} tilt-card flex min-w-0 items-center gap-3 rounded-2xl p-4`}>
                    <span className="tone-badge flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-md"><p.icon className="h-5 w-5" strokeWidth={1.8} /></span>
                    <span className="min-w-0 font-display text-lg font-bold leading-tight text-forest">{p.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal className="mt-8">
          <PhotoGrid photos={photos} cols="columns-2 sm:columns-3 lg:columns-4" emptyLabel="Photos of students at sports, cultural events and competitions will be added here soon." emptyRatio="aspect-[16/6]" testid="beyond-grid" />
        </Reveal>
      </div>
    </section>
  );
};

export default function Results() {
  return (
    <main>
      <PageHero />
      <MorePhotos />
      <BeyondAcademics />
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <ResultsBody />
      </section>
    </main>
  );
}
