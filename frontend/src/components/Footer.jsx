import { Link } from "react-router-dom";
import { Phone, Instagram, Youtube, Facebook, Linkedin, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { BRAND, CAMPUSES } from "@/data/content";
import { openWhatsApp, DEMO_MSG } from "@/lib/site";

const socialToast = () => toast.info("Link coming soon — share your page URL with us to activate it.");

export const SocialIcons = ({ light = true }) => {
  const cls = `flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 hover:scale-110 hover:border-gold hover:text-gold ${
    light ? "border-cream/20 text-cream/70" : "border-navy/20 text-navy/70"
  }`;
  return (
    <div className="flex items-center gap-3">
      <a data-testid="social-instagram" href={BRAND.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={cls}>
        <Instagram className="h-4 w-4" strokeWidth={1.8} />
      </a>
      <a data-testid="social-youtube" href={BRAND.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className={cls}>
        <Youtube className="h-4 w-4" strokeWidth={1.8} />
      </a>
      <button data-testid="social-facebook" onClick={socialToast} aria-label="Facebook" className={cls}>
        <Facebook className="h-4 w-4" strokeWidth={1.8} />
      </button>
      <button data-testid="social-linkedin" onClick={socialToast} aria-label="LinkedIn" className={cls}>
        <Linkedin className="h-4 w-4" strokeWidth={1.8} />
      </button>
    </div>
  );
};

export const Footer = () => (
  <footer data-testid="site-footer" className="bg-navy text-cream">
    <div className="border-b border-gold/15 bg-[#0d2544]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-5 sm:flex-row sm:px-8">
        <p data-testid="footer-admissions-banner" className="text-center text-sm font-semibold tracking-wide text-gold">
          Admissions Open for Session 2026–27 · Starts 15th March 2026 · Limited Seats — Hurry Up!
        </p>
        <button
          data-testid="footer-demo-btn"
          onClick={() => openWhatsApp(DEMO_MSG)}
          className="flex items-center gap-2 rounded-full bg-gold px-5 py-2 text-xs font-bold text-navy transition-transform duration-300 hover:scale-105"
        >
          <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.2} /> Book Free Demo
        </button>
      </div>
    </div>

    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 font-serif text-xl font-semibold text-gold">S</div>
          <p className="font-serif text-xl font-semibold">Goyal Academy</p>
        </div>
        <p className="mt-5 font-serif text-sm italic leading-relaxed text-cream/60">"{BRAND.tagline}"</p>
        <div className="mt-6"><SocialIcons /></div>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">Our Campuses</p>
        <ul className="mt-5 space-y-4">
          {CAMPUSES.map((c) => (
            <li key={c.id} data-testid={`footer-${c.id}`}>
              <p className="text-sm font-semibold text-cream/90">{c.name}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-cream/50">{c.address}</p>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">Quick Links</p>
        <ul className="mt-5 space-y-3 text-sm text-cream/70">
          <li><Link data-testid="footer-link-home" to="/" className="transition-colors hover:text-gold">Home</Link></li>
          <li><Link data-testid="footer-link-menu" to="/explore" className="transition-colors hover:text-gold">Menu — Explore Everything</Link></li>
          <li><Link data-testid="footer-link-about" to="/about" className="transition-colors hover:text-gold">About Us</Link></li>
          <li><Link data-testid="footer-link-visit" to="/visit" className="transition-colors hover:text-gold">Visit Us</Link></li>
          <li><a data-testid="footer-link-instagram" href={BRAND.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold">Instagram {BRAND.instagramHandle}</a></li>
          <li><a data-testid="footer-link-youtube" href={BRAND.youtube} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold">YouTube — Goyal Academy</a></li>
        </ul>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">Talk To Us</p>
        <ul className="mt-5 space-y-3">
          {BRAND.phones.slice(0, 2).map((p) => (
            <li key={p}>
              <a data-testid={`footer-phone-${p}`} href={`tel:+91${p}`} className="flex items-center gap-2.5 text-sm text-cream/80 transition-colors hover:text-gold">
                <Phone className="h-4 w-4 text-gold" strokeWidth={1.8} /> +91 {p.slice(0, 5)} {p.slice(5)}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs leading-relaxed text-cream/40">English Grooming Classes: +91 94245 62299</p>
        <p className="mt-2 text-xs text-cream/40">{BRAND.website}</p>
      </div>
    </div>

    <div className="border-t border-cream/10">
      <p className="mx-auto max-w-7xl px-5 py-6 text-center text-xs text-cream/40 sm:px-8">
        © Goyal Academy — An Investment In Knowledge Pays The Best Interest.
      </p>
    </div>
  </footer>
);
