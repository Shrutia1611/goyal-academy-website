import { Reveal, SectionHeading } from "@/components/Reveal";
import { PhotoGrid } from "@/components/Photo";
import { usePhotos } from "@/hooks/usePhotos";

const PageHero = () => (
  <section className="texture-grain pb-14 pt-32 sm:pt-40">
    <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
      <Reveal>
        <p className="eyebrow">Moments</p>
        <h1 data-testid="gallery-heading" className="mt-5 font-display text-4xl font-bold leading-[1.12] tracking-tight text-forest sm:text-5xl lg:text-6xl">Gallery</h1>
      </Reveal>
    </div>
  </section>
);

const MediaSection = ({ id, section, eyebrow, title, sub, emptyLabel, ivory = false, cols }) => {
  const { photos } = usePhotos(section);
  return (
    <section id={id} data-testid={`${id}-section`} className={`py-20 ${ivory ? "bg-ivory" : ""}`}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading align="left" eyebrow={eyebrow} title={title} sub={sub} />
        <Reveal className="mt-10">
          <PhotoGrid photos={photos} cols={cols} emptyLabel={emptyLabel} testid={`${id}-grid`} />
        </Reveal>
      </div>
    </section>
  );
};

export default function Gallery() {
  return (
    <main>
      <PageHero />
      <MediaSection id="students" section="students" eyebrow="01" title="Hear It From Our Students" sub="Our students, in their own words." emptyLabel="Student videos will be added here soon." cols="columns-1 sm:columns-2 lg:columns-3" />
      <MediaSection id="photos" section="gallery" eyebrow="02" title="Gallery" sub="Photos of the academy — classrooms, campuses and celebrations." emptyLabel="Academy photos will be added here soon." ivory cols="columns-2 sm:columns-3 lg:columns-4" />
      <MediaSection id="social" section="social" eyebrow="03" title="Social Events and Festivals" sub="Festival celebrations, community bonding and our Blind School initiative." emptyLabel="Event photos will be added here soon." cols="columns-2 sm:columns-3 lg:columns-4" />
    </main>
  );
}
