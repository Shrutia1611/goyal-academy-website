import { PhotoFrame } from "@/components/Photo";
import { usePhotos } from "@/hooks/usePhotos";
import { Reveal } from "@/components/Reveal";
import { FACULTY } from "@/data/content";

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const FacultyRow = ({ f, light }) => {
  const { first } = usePhotos("faculty", f.name);
  return (
    <div
      data-testid={`faculty-${slug(f.name)}`}
      className={`flex items-center gap-5 rounded-3xl border p-5 transition-all duration-300 hover:-translate-y-1 ${light ? "border-cream/10 bg-[#252E52] hover:border-terra/40" : "border-forest/10 bg-white hover:border-terra/50"}`}
    >
      <PhotoFrame photo={first} ratio="aspect-square" rounded="rounded-2xl" initials={f.name} alt={f.name} className="w-24 shrink-0 sm:w-28" testid={`faculty-photo-${slug(f.name)}`} />
      <div className="min-w-0">
        <p className={`font-display text-xl font-semibold leading-tight ${light ? "text-cream" : "text-forest"}`}>{f.name}</p>
        {f.subject && <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-terra">Subject: {f.subject}</p>}
        {f.qualification ? (
          <p className={`mt-2 text-sm leading-relaxed ${light ? "text-cream/70" : "text-charcoal/70"}`}>{f.qualification}</p>
        ) : (
          <p data-testid={`faculty-qualification-pending-${slug(f.name)}`} className={`mt-2 text-xs italic ${light ? "text-cream/45" : "text-charcoal/45"}`}>Qualification to be confirmed</p>
        )}
      </div>
    </div>
  );
};

export const FacultyList = ({ light = false }) => (
  <div data-testid="faculty-list" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
    {FACULTY.map((f, i) => (
      <Reveal key={f.name} delay={(i % 3) * 0.07}>
        <FacultyRow f={f} light={light} />
      </Reveal>
    ))}
  </div>
);
