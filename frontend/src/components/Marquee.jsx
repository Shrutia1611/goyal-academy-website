import { BRAND } from "@/data/content";

const items = [...BRAND.slogans, BRAND.tagline];

export const Marquee = ({ dark = false }) => (
  <div
    data-testid="editorial-marquee"
    className={`overflow-hidden border-y py-5 ${dark ? "border-terra/20 bg-forest" : "border-terra/25 bg-[#FBF7EF]"}`}
    aria-hidden="true"
  >
    <div className="marquee-track">
      {[0, 1].map((dup) => (
        <div key={dup} className="flex shrink-0 items-center">
          {items.map((t, i) => (
            <span key={i} className="flex items-center">
              <span className={`whitespace-nowrap font-display text-xl italic sm:text-2xl ${dark ? "text-cream/35" : "text-forest/30"}`}>{t}</span>
              <span className="mx-10 inline-block h-1.5 w-1.5 rotate-45 bg-terra/60" />
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);
