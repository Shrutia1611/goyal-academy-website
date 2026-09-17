import { Camera } from "lucide-react";

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const PhotoSlot = ({ label, sublabel, ratio = "aspect-[4/5]", icon: Icon = Camera, dark = true, className = "" }) => (
  <div
    data-testid={`photo-slot-${slug(label)}`}
    className={`photo-slot-frame relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-gold/40 text-center ${ratio} ${className}`}
    role="img"
    aria-label={`${label} — photo placeholder`}
  >
    <div className="pointer-events-none absolute inset-3 rounded-xl border border-dashed border-gold/30" />
    <div className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l-2 border-t-2 border-gold/60" />
    <div className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r-2 border-t-2 border-gold/60" />
    <div className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-gold/60" />
    <div className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-gold/60" />
    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 bg-navy/60">
      <Icon className="h-5 w-5 text-gold" strokeWidth={1.5} />
    </div>
    <p className="mt-4 px-6 font-serif text-sm font-medium text-cream sm:text-base">{label}</p>
    {sublabel && <p className="mt-1 px-6 text-[11px] uppercase tracking-[0.2em] text-gold/80">{sublabel}</p>}
    <p className="mt-3 px-6 text-[10px] uppercase tracking-[0.25em] text-cream/40">Photo slot — your photo here</p>
  </div>
);
