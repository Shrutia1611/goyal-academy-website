import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Lightbox } from "@/components/Photo";
import { photoUrl } from "@/lib/api";
import { usePhotos } from "@/hooks/usePhotos";

export const CollageSlider = ({ section = "toppers", className = "", interval = 5000 }) => {
  const { photos } = usePhotos(section);
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const [lb, setLb] = useState(null);
  const [paused, setPaused] = useState(false);
  const [touched, setTouched] = useState(false);
  const count = photos.length;

  const go = (i) => {
    const n = (i + count) % count;
    ref.current?.children[n]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    setIdx(n);
  };

  useEffect(() => {
    if (count < 2 || paused || touched || lb !== null) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const cur = Math.round(el.scrollLeft / el.clientWidth);
      const n = (cur + 1) % count;
      el.children[n]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      setIdx(n);
    }, interval);
    return () => clearInterval(t);
  }, [count, paused, touched, lb, interval]);

  if (!count) return null;
  const stop = () => setTouched(true);
  const onScroll = () => {
    const el = ref.current;
    if (el) setIdx(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div
      data-testid={`${section}-slider`}
      data-autoplay={count > 1 && !paused && !touched ? "on" : "off"}
      className={`relative ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={stop}
      onPointerDown={stop}
    >
      <div ref={ref} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth rounded-3xl">
        {photos.map((p, i) => (
          <div key={p.id} data-testid={`${section}-slide-${i}`} onClick={() => setLb(i)} className="w-full shrink-0 snap-start cursor-zoom-in">
            <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-forest">
              <img src={photoUrl(p)} alt={p.caption || "Toppers collage"} loading={i === 0 ? "eager" : "lazy"} className="mx-auto max-h-[78vh] w-full object-contain" />
              {p.caption && <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 to-transparent px-6 pb-4 pt-12 text-sm font-semibold text-cream">{p.caption}</p>}
            </div>
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <>
          <button data-testid={`${section}-slider-prev`} onClick={() => go(idx - 1)} aria-label="Previous" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-forest shadow-lg transition-all hover:scale-105 hover:bg-terra hover:text-cream sm:left-5"><ChevronLeft className="h-5 w-5" /></button>
          <button data-testid={`${section}-slider-next`} onClick={() => go(idx + 1)} aria-label="Next" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-forest shadow-lg transition-all hover:scale-105 hover:bg-terra hover:text-cream sm:right-5"><ChevronRight className="h-5 w-5" /></button>
          <div className="mt-5 flex items-center justify-center gap-2">
            {photos.map((p, i) => (
              <button key={p.id} data-testid={`${section}-slider-dot-${i}`} onClick={() => go(i)} aria-label={`Slide ${i + 1}`} className={`h-2 rounded-full transition-all duration-300 ${i === idx ? "w-8 bg-terra" : "w-2 bg-forest/25 hover:bg-forest/50"}`} />
            ))}
            <span className="ml-3 text-xs font-bold tracking-wider text-dim">{idx + 1} / {photos.length}</span>
          </div>
        </>
      )}
      <Lightbox photos={photos} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </div>
  );
};
