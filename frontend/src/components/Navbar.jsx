import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, MessageCircle } from "lucide-react";
import { openWhatsApp, DEMO_MSG } from "@/lib/site";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/explore", label: "Menu" },
  { to: "/about", label: "About Us" },
  { to: "/visit", label: "Visit Us" },
];

const Monogram = ({ size = "h-10 w-10 text-lg" }) => (
  <div className={`flex ${size} items-center justify-center rounded-full border border-terra/60 bg-forest font-display font-semibold text-terra shadow-[0_0_20px_-6px_rgba(201,150,43,0.6)]`}>
    S
  </div>
);

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <>
      <header
        data-testid="main-navbar"
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-cream/90 py-2 shadow-[0_12px_40px_-18px_rgba(27,35,64,0.35)] backdrop-blur-md"
            : "bg-cream/70 py-4 backdrop-blur-sm"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link to="/" data-testid="nav-logo" className="flex items-center gap-3">
            <Monogram size={scrolled ? "h-9 w-9 text-base" : "h-10 w-10 text-lg"} />
            <div className="leading-tight">
              <p className="font-display text-base font-semibold text-forest sm:text-lg">Goyal Academy</p>
              <p className="hidden text-[10px] uppercase tracking-[0.22em] text-terra sm:block">Learn · Grow · Succeed</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                data-testid={`nav-link-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
                className={({ isActive }) =>
                  `relative text-sm font-semibold tracking-wide transition-colors duration-300 ${
                    isActive ? "text-forest after:absolute after:-bottom-1.5 after:left-0 after:h-[2px] after:w-full after:bg-terra" : "text-charcoal/60 hover:text-forest"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              data-testid="nav-book-demo-btn"
              onClick={() => openWhatsApp(DEMO_MSG)}
              className="hidden items-center gap-2 rounded-full bg-terra px-5 py-2.5 text-sm font-bold text-forest shadow-[0_8px_24px_-10px_rgba(201,150,43,0.8)] transition-all duration-300 hover:scale-[1.04] hover:bg-[#A87A1E] sm:flex"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
              Book Free Demo
            </button>
            <button
              data-testid="nav-mobile-menu-btn"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-forest/15 text-forest lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            data-testid="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[80] flex flex-col bg-forest"
          >
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <Monogram />
                <p className="font-display text-lg font-semibold text-cream">Goyal Academy</p>
              </div>
              <button data-testid="mobile-menu-close-btn" onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col items-start justify-center gap-2 px-8" aria-label="Mobile">
              {LINKS.map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.07, duration: 0.5 }}>
                  <NavLink
                    to={l.to}
                    data-testid={`mobile-nav-link-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
                    className={({ isActive }) => `font-display text-4xl font-medium ${isActive ? "text-terra" : "text-cream/80"}`}
                  >
                    {l.label}
                  </NavLink>
                </motion.div>
              ))}
              <motion.button
                data-testid="mobile-book-demo-btn"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                onClick={() => openWhatsApp(DEMO_MSG)}
                className="mt-10 flex items-center gap-2 rounded-full bg-terra px-7 py-3.5 text-sm font-bold text-forest"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
                Book Free Demo Class
              </motion.button>
            </nav>
            <p className="px-8 pb-8 font-display text-sm italic text-cream/40">An Investment In Knowledge Pays The Best Interest.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
