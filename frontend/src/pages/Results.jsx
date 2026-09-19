import { Reveal, SectionHeading } from "@/components/Reveal";
import { PhotoGrid } from "@/components/Photo";
import { PlaceholderBlock } from "@/components/Placeholder";
import { CollageSlider } from "@/components/CollageSlider";
import { ResultsBody } from "@/components/CategoryContent";
import { usePhotos } from "@/hooks/usePhotos";

const PageHero = () => (
  <section className="texture-grain pb-14 pt-32 sm:pt-40">
    <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
      <Reveal>
        <p className="eyebrow">Class of 2025</p>
        <h1 data-testid="results-heading" className="mt-5 font-display text-4xl font-bold leading-[1.12] tracking-tight text-forest sm:text-5xl lg:text-6xl">Results and Achievements</h1>
      </Reveal>
    </div>
  </section>
);

const MorePhotos = () => {
  const { photos } = usePhotos("results");
  return (
    <section data-testid="results-more-section" className="bg-ivory py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading align="left" eyebrow="More" title="Moments of Achievement" />
        <Reveal className="mt-10">
          {photos.length ? <PhotoGrid photos={photos} cols="columns-2 sm:columns-3 lg:columns-4" testid="results-photos-grid" /> : <PlaceholderBlock testid="results-placeholder" label="More results, stories and photos will be added here soon." />}
        </Reveal>
      </div>
    </section>
  );
};

export default function Results() {
  return (
    <main>
      <PageHero />
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <Reveal><CollageSlider section="toppers" /></Reveal>
        <div className="mt-14"><ResultsBody collage={false} /></div>
      </section>
      <MorePhotos />
    </main>
  );
}
