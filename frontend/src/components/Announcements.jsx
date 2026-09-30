import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Megaphone } from "lucide-react";
import { api } from "@/lib/api";

export const useAnnouncements = () => {
  const [list, setList] = useState([]);
  useEffect(() => {
    let on = true;
    api.get("/announcements").then((r) => on && setList(r.data)).catch(() => {});
    return () => { on = false; };
  }, []);
  return list;
};

export const AnnouncementBar = ({ list }) => {
  if (!list.length) return null;
  return (
    <section data-testid="announcements-section" className="mx-auto max-w-[1400px] px-3 pt-28 sm:px-6 sm:pt-32">
      <div className="space-y-2">
        {list.map((a, i) => (
          <motion.div
            key={a.id}
            data-testid={`announcement-${i}`}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="tone-card tone-gold flex items-start gap-3 rounded-2xl px-5 py-3.5 sm:items-center"
          >
            <span className="tone-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow"><Megaphone className="h-4 w-4" /></span>
            <p className="text-sm font-semibold leading-relaxed text-forest sm:text-base">{a.text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
