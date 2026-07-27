export default function Badge({ children, tone = "primary", className = "" }) {
  const tones = {
    primary: "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow-md",
    light: "bg-white/90 dark:bg-black/90 text-[#6C4DFF] dark:text-[#FFD166] border border-line dark:border-white/20 shadow-md",
    dark: "bg-black/85 dark:bg-[#151525] text-white dark:text-[#FFD166] border border-white/20 shadow-lg backdrop-blur-md",
    success: "bg-emerald-500 text-white shadow-md",
    accent: "bg-[#FFD166] text-black font-extrabold shadow-md",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${tones[tone] || tones.primary} ${className}`}
      style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.30)" }}
    >
      {children}
    </span>
  );
}
