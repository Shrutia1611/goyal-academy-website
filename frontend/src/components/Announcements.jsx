import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Megaphone } from "lucide-react";
import { api, photoUrl } from "@/lib/api";
import { usePhotos } from "@/hooks/usePhotos";
import { Lightbox } from "@/components/Photo";

export const useAnnouncements = () => {
  const [list, setList] = useState([]);
  useEffect(() => {
    let on = true;
    api.get("/announcements").then((r) => on && setList(r.data)).catch(() => {});
    return () => { on = false; };
  }, []);
  return list;
};

const TONES = ["gold", "teal", "violet", "berry"];

export const AnnouncementBar = ({ list }) => {
  const { photos } = usePhotos("announcement");
  const [lb, setLb] = useState(null);
  if (!list.length) return null;
  const posters = list.map((a) => photos.find((p) => p.id === a.photo_id)).filter(Boolean);
  return (
    <section data-testid="announcements-section" className="mx-auto max-w-[1400px] px-3 pt-28 sm:px-6 sm:pt-32">
      <div className="space-y-3">
        {list.map((a, i) => {
          const poster = photos.find((p) => p.id === a.photo_id);
          return (
            <motion.div
              key={a.id}
              data-testid={`announcement-${i}`}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={`tone-card tone-${TONES[i % 4]} overflow-hidden rounded-2xl ${poster ? "p-3 sm:p-4" : "px-5 py-3.5"}`}
            >
              {poster && (
                <button
                  type="button"
                  data-testid={`announcement-poster-${i}`}
                  onClick={() => setLb(posters.indexOf(poster))}
                  aria-label="View announcement poster"
                  className="block w-full cursor-zoom-in overflow-hidden rounded-xl"
                >
                  <img src={photoUrl(poster)} alt={a.text || "Announcement"} loading={i === 0 ? "eager" : "lazy"} decoding="async" className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full object-contain" />
                </button>
              )}
              {a.text && (
                <div className={`flex items-start gap-3 sm:items-center ${poster ? "mt-3 px-1" : ""}`}>
                  <span className="tone-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow"><Megaphone className="h-4 w-4" /></span>
                  <p className="text-sm font-semibold leading-relaxed text-forest sm:text-base">{a.text}</p>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
      <Lightbox photos={posters} index={lb} onClose={() => setLb(null)} onIndex={setLb} showCaptions={false} />
    </section>
  );
};
