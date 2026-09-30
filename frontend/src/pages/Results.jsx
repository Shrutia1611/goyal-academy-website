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

export default function Results() {
  return (
    <main>
      <PageHero />
      <MorePhotos />
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <ResultsBody />
      </section>
    </main>
  );
}
