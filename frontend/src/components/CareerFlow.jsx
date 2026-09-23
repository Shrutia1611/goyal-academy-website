import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { CAREERS } from "@/data/content";
import { tone } from "@/lib/tones";

const TONES = ["gold", "teal", "violet", "berry"];

export const CareerFlow = () => (
  <div data-testid="career-flow" className="relative mx-auto max-w-3xl [perspective:1400px]">
    <motion.div
      aria-hidden="true"
      initial={{ scaleY: 0 }}
      whileInView={{ scaleY: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      className="flow-line absolute left-5 top-4 bottom-4 w-[3px] origin-top rounded-full sm:left-1/2 sm:-translate-x-1/2"
    />
    <div className="space-y-8">
      {CAREERS.map((c, i) => {
        const t = tone(TONES[i % 4]);
        const right = i % 2 === 1;
        return (
          <motion.div
            key={c.title}
            data-testid={`career-node-${i + 1}`}
            initial={{ opacity: 0, y: 40, rotateX: 18 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: "preserve-3d" }}
            className={`relative flex items-start gap-5 pl-12 sm:w-1/2 sm:pl-0 ${right ? "sm:ml-auto sm:pl-10" : "sm:pr-10"}`}
          >
            <span className={`absolute left-[9px] top-6 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-md sm:top-7 ${right ? "sm:-left-3" : "sm:left-auto sm:-right-3"} ${t.dot}`}>{i + 1}</span>
            <div className="tilt-card glass w-full rounded-3xl p-5 sm:p-6">
              <span className={`inline-block rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${t.soft}`}>Path {String(i + 1).padStart(2, "0")}</span>
              <h4 className="mt-3 font-display text-2xl font-semibold leading-tight text-forest">{c.title}</h4>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {c.roles.map((r, j) => (
                  <span key={r} className="flex items-center gap-1.5">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${j === c.roles.length - 1 ? t.solid : "bg-white/80 text-charcoal/75 shadow-sm"}`}>{r}</span>
                    {j < c.roles.length - 1 && <span className={`text-sm ${t.text}`}>→</span>}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
    <div className="mt-8 flex justify-center"><ArrowDown className="h-5 w-5 animate-bounce text-terra" /></div>
  </div>
);
