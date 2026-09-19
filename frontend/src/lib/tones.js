export const TONES = {
  gold: { solid: "bg-terra text-forest", soft: "bg-terra/12 text-[#8a6412] border-terra/30", text: "text-terra", ring: "ring-terra/40", dot: "bg-terra", hex: "#C9962B" },
  teal: { solid: "bg-teal text-white", soft: "bg-teal/10 text-teal border-teal/25", text: "text-teal", ring: "ring-teal/40", dot: "bg-teal", hex: "#0E7368" },
  violet: { solid: "bg-violet text-white", soft: "bg-violet/10 text-violet border-violet/25", text: "text-violet", ring: "ring-violet/40", dot: "bg-violet", hex: "#5B3B8C" },
  berry: { solid: "bg-berry text-white", soft: "bg-berry/10 text-berry border-berry/25", text: "text-berry", ring: "ring-berry/40", dot: "bg-berry", hex: "#A62F45" },
};

export const tone = (t) => TONES[t] || TONES.gold;

export const programTone = (label = "") => {
  const s = label.toLowerCase();
  if (s.includes("commerce") || s.includes("ipmat") || s.includes("cuet")) return "gold";
  if (s.includes("neet") || s.includes("bio")) return "teal";
  if (s.includes("jee") || s.includes("iit")) return "violet";
  return "berry";
};

export const programLabel = (t) => ({ gold: "Commerce", teal: "Science / NEET", violet: "IIT-JEE", berry: "Foundation" }[t] || t);
