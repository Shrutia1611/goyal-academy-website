import { useEffect, useState } from "react";
import { usePhotos } from "@/hooks/usePhotos";
import { photoUrl } from "@/lib/api";
import { EmptyFrame } from "@/components/Photo";
import { SectionHeading } from "@/components/Reveal";

const PLACEHOLDERS = [0, 1, 2, 3, 4];

export const ReviewsShowcase = () => {
  const { photos } = usePhotos("reviews");
  const items = photos.length ? photos : PLACEHOLDERS.map((i) => ({ id: `ph-${i}`, placeholder: true }));
  const [idx, setIdx] = useState(0);
  const n = items.length;

  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % n), 3200);
    return () => clearInterval(t);
  }, [n]);

  return (
    <section id="reviews" data-testid="reviews-section" className="overflow-hidden bg-ivory py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="Real Reviews" title="Why Students Choose Us" />
      </div>
      <div data-testid="reviews-showcase" className="relative mx-auto mt-14 h-[300px] w-full max-w-5xl select-none sm:h-[380px]" style={{ perspective: "1400px" }} aria-live="off">
        {items.map((p, i) => {
          let off = i - idx;
          if (off > n / 2) off -= n;
          if (off < -n / 2) off += n;
          const abs = Math.abs(off);
          const visible = abs <= 2;
          const x = off * (typeof window !== "undefined" && window.innerWidth < 640 ? 46 : 62);
          return (
            <div
              key={p.id}
              data-testid={`review-slide-${i}`}
              data-center={off === 0 ? "true" : "false"}
              className="pointer-events-none absolute left-1/2 top-0 flex h-full w-[62%] max-w-[420px] items-center justify-center sm:w-[46%]"
              style={{
                transform: `translateX(calc(-50% + ${x}%)) translateZ(${-abs * 160}px) rotateY(${-off * 28}deg) scale(${1 - abs * 0.08})`,
                opacity: visible ? 1 - abs * 0.28 : 0,
                zIndex: 10 - abs,
                transition: "transform 0.9s cubic-bezier(0.22,1,0.36,1), opacity 0.9s ease",
                transformStyle: "preserve-3d",
              }}
            >
              {p.placeholder ? (
                <EmptyFrame ratio="h-full" label="Review screenshot" rounded="rounded-3xl" className="h-full shadow-layered" />
              ) : (
                <img src={photoUrl(p)} alt="" draggable={false} className="max-h-full w-auto max-w-full rounded-3xl border border-white/70 object-contain shadow-layered" />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
