import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

/**
 * Luxury3DDivider
 * Premium Neumorphism + Glassmorphism + Soft 3D Floating Emblem Section Divider
 * Features a high-visibility, glowing 3D hairline metallic glass gradient divider bar.
 */
export default function Luxury3DDivider({ 
  icon: Icon = Sparkles, 
  label = "",
  className = "" 
}) {
  return (
    <div className={`relative py-0 sm:py-0.5 my-0 -my-2 flex items-center justify-center overflow-visible z-20 ${className}`}>
      {/* ── 1. High-Visibility Metallic Glass Gradient Line ── */}
      <div 
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] pointer-events-none"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(108,77,255,0.7) 20%, rgba(168,85,247,0.9) 50%, rgba(255,209,102,0.8) 80%, transparent 100%)",
          boxShadow: "0 0 12px rgba(108, 77, 255, 0.5), 0 0 4px rgba(255, 209, 102, 0.4)",
        }}
      />
      {/* Secondary Crisp Core Line */}
      <div 
        className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-[1px] pointer-events-none opacity-80"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.9) 50%, transparent 100%)",
        }}
      />

      {/* ── 2. Ambient Background Glow Behind Emblem ── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#6C4DFF]/25 dark:bg-[#6C4DFF]/40 rounded-full blur-2xl pointer-events-none" />

      {/* ── 3. Floating 3D Neumorphic + Glassmorphic Emblem Button ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 10 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, margin: "-20px" }}
        whileHover={{ scale: 1.1, translateY: -2 }}
        transition={{ type: "spring", stiffness: 350, damping: 22 }}
        className="relative z-10 flex items-center gap-2.5 px-4 py-2 rounded-full cursor-pointer group"
        style={{
          background: "linear-gradient(135deg, rgba(108, 77, 255, 0.95) 0%, rgba(168, 85, 247, 0.90) 50%, rgba(15, 15, 25, 0.95) 100%)",
          boxShadow: `
            0 12px 28px -6px rgba(108, 77, 255, 0.6),
            0 4px 14px rgba(0, 0, 0, 0.45),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.7),
            inset 0 -2px 4px rgba(0, 0, 0, 0.4)
          `,
          border: "1px solid rgba(255, 255, 255, 0.3)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        {/* Soft 3D Inner Emblem Circle */}
        <div 
          className="w-8 h-8 rounded-full bg-gradient-to-br from-white/30 via-white/10 to-transparent flex items-center justify-center border border-white/40 shadow-inner group-hover:rotate-12 transition-transform duration-300"
          style={{
            boxShadow: "inset 0 1px 2px rgba(255, 255, 255, 0.8), 0 2px 6px rgba(0, 0, 0, 0.3)"
          }}
        >
          <Icon size={16} className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] stroke-[2.2]" />
        </div>

        {/* Label */}
        {label && (
          <span className="text-[11px] font-extrabold tracking-widest uppercase text-white drop-shadow-sm pr-1">
            {label}
          </span>
        )}

        {/* Outer Ring Ambient Pulse */}
        <div className="absolute inset-0 rounded-full border border-[#FFD166]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none scale-105" />
      </motion.div>
    </div>
  );
}
