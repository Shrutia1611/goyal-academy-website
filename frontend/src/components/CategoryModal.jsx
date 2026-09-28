import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { CategoryBody } from "@/components/CategoryContent";

export const CategoryModal = ({ category, onClose }) => {
  useEffect(() => {
    if (!category) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    window.__lenis?.stop();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.__lenis?.start();
    };
  }, [category, onClose]);

  return (
    <AnimatePresence>
      {category && (
        <div className={`modal-tone tone-${category.tone || "navy"} fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6`} role="dialog" aria-modal="true" aria-label={category.title}>
          <style>{`.modal-tone .eyebrow{color:var(--tone)!important}`}</style>
          <motion.div
            data-testid="category-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="absolute inset-0 bg-forest/75 backdrop-blur-sm"
          />
          <motion.div
            data-testid="category-modal"
            initial={{ opacity: 0, y: 70, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-terra/30 bg-cream shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-terra/20 bg-[#FBF7EF] px-6 py-4 sm:px-8">
              <div className="flex items-center gap-3.5">
                <div className="tone-badge flex h-11 w-11 items-center justify-center rounded-full">
                  <category.icon className="h-5 w-5 text-terra" strokeWidth={1.7} />
                </div>
                <div>
                  <p data-testid="category-modal-title" className="font-display text-lg font-semibold text-forest sm:text-xl">{category.title}</p>
                  <p className="text-xs text-charcoal/55">{category.desc}</p>
                </div>
              </div>
              <button data-testid="category-modal-close" onClick={onClose} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-forest/15 text-forest transition-all duration-300 hover:rotate-90 hover:border-terra hover:text-terra">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
              <CategoryBody id={category.id} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
