import { ExternalLink, Youtube } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { PlaceholderBlock } from "@/components/Placeholder";
import { VideosBody, NotesBody, CareerBody } from "@/components/CategoryContent";
import { useSettings, youtubeId } from "@/hooks/useSettings";
import { BRAND } from "@/data/content";

const PageHero = () => (
  <section className="texture-grain pb-14 pt-32 sm:pt-40">
    <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
      <Reveal>
        <p className="eyebrow">Learn With Us</p>
        <h1 data-testid="content-heading" className="mt-5 font-display text-4xl font-bold leading-[1.12] tracking-tight text-forest sm:text-5xl lg:text-6xl">Content</h1>
      </Reveal>
    </div>
  </section>
);

const Lectures = () => {
  const { videos } = useSettings();
  const has = videos.map(youtubeId).some(Boolean);
  return (
    <section id="lectures" data-testid="lectures-section" className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
      <SectionHeading align="left" eyebrow="01" title="Online Lectures" sub="Concept lessons and motivation from Sunny Sir — on our YouTube channel." />
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <a data-testid="lectures-channel-link" href={BRAND.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-terra px-6 py-3 text-sm font-bold text-forest transition-transform duration-300 hover:scale-105">
          <Youtube className="h-4 w-4" /> Visit our YouTube channel <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <span className="text-xs text-charcoal/55">{BRAND.youtube.replace("https://www.youtube.com/", "")}</span>
      </div>
      <div className="mt-10">
        {has ? <VideosBody /> : <PlaceholderBlock testid="lectures-placeholder" label="Individual lecture videos will be added here soon." />}
      </div>
    </section>
  );
};

const Notes = () => (
  <section id="notes" data-testid="notes-section" className="bg-ivory py-20">
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      <SectionHeading align="left" eyebrow="02" title="Notes and Study Material" sub="Downloadable and linked study material, organised class-wise." />
      <div className="mt-10"><PlaceholderBlock testid="notes-placeholder" label="Study material links will be added here soon." /></div>
      <div className="mt-8"><NotesBody /></div>
    </div>
  </section>
);

const Careers = () => (
  <section id="careers" data-testid="careers-section" className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
    <SectionHeading align="left" eyebrow="03" title="Career Counselling Roadmap" />
    <div className="mt-10"><CareerBody /></div>
  </section>
);

export default function Content() {
  return (
    <main>
      <PageHero />
      <Lectures />
      <Notes />
      <Careers />
    </main>
  );
}
