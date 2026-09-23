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
      className="tilt-card glass flex items-center gap-5 rounded-3xl p-5"
    >
      <PhotoFrame photo={first} ratio="aspect-square" rounded="rounded-2xl" initials={f.name} alt={f.name} className="w-24 shrink-0 sm:w-28" testid={`faculty-photo-${slug(f.name)}`} />
      <div className="min-w-0">
        <p className={`font-display text-xl font-semibold leading-tight ${light ? "text-cream" : "text-forest"}`}>{f.name}</p>
        {f.subject && <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-terra">Subject: {f.subject}</p>}
        {f.lines.length > 0 && (
          <ul className={`mt-2 space-y-0.5 text-sm leading-relaxed ${light ? "text-cream/70" : "text-charcoal/70"}`}>
            {f.lines.map((l) => <li key={l}>{l}</li>)}
          </ul>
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
