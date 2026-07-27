import { motion } from "framer-motion";
import { FiShoppingBag } from "react-icons/fi";
import { useState } from "react";

/**
 * LiquidMetalButton (Water Wave & Rising Bubbles Button)
 * Features an undulating liquid water fill level, dual animated SVG wave paths,
 * rising floating water bubbles, and a glass sheen reflection.
 */
export default function LiquidMetalButton({
  onClick,
  children = "Shop Now",
  className = ""
}) {
  const [isHovered, setIsHovered] = useState(false);

  // 6 Animated Rising Bubbles with randomized positions & delays
  const BUBBLES = [
    { id: 1, left: "15%", size: 6, delay: 0.1, duration: 2.2 },
    { id: 2, left: "32%", size: 8, delay: 0.8, duration: 2.8 },
    { id: 3, left: "48%", size: 5, delay: 0.4, duration: 2.0 },
    { id: 4, left: "65%", size: 9, delay: 1.2, duration: 3.1 },
    { id: 5, left: "80%", size: 6, delay: 0.6, duration: 2.4 },
    { id: 6, left: "90%", size: 4, delay: 1.5, duration: 1.9 },
  ];

  return (
    <motion.button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.06, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className={`relative inline-flex items-center justify-center gap-2.5 font-extrabold text-white rounded-full overflow-hidden cursor-pointer group shadow-2xl border border-white/30 backdrop-blur-md ${className}`}
      style={{
        fontSize: 13,
        letterSpacing: "0.09em",
        textTransform: "uppercase",
        padding: "14px 34px",
        background: "rgba(15, 15, 25, 0.85)",
        boxShadow: `
          0 12px 32px -4px rgba(108, 77, 255, 0.55),
          0 4px 16px rgba(0, 0, 0, 0.4),
          inset 0 1.5px 2px rgba(255, 255, 255, 0.6),
          inset 0 -2px 4px rgba(0, 0, 0, 0.5)
        `,
      }}
    >
      {/* ── 1. LIQUID WATER FILL LEVEL (Fills up on hover & stays active on mobile) ── */}
      <motion.div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        initial={{ height: "68%" }}
        animate={{ height: isHovered ? "100%" : "68%" }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background: "linear-gradient(to top, #6C4DFF 0%, #A855F7 50%, #06B6D4 100%)",
        }}
      >
        {/* Animated SVG Undulating Water Wave Surface */}
        <div className="absolute -top-3 left-0 w-[200%] h-6 pointer-events-none opacity-90 animate-waterWave">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-full fill-[#06B6D4]">
            <path d="M0,0 C150,90 350,-40 500,45 C650,130 900,-20 1200,40 L1200,120 L0,120 Z" />
          </svg>
        </div>

        {/* Secondary Glare Wave */}
        <div className="absolute -top-2 left-0 w-[200%] h-5 pointer-events-none opacity-50 animate-waterWaveReverse">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-full fill-[#FFD166]">
            <path d="M0,30 C200,-20 400,80 600,10 C800,-40 1000,70 1200,20 L1200,120 L0,120 Z" />
          </svg>
        </div>
      </motion.div>

      {/* ── 2. RISING WATER BUBBLES (Infinite bubbling) ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {BUBBLES.map((b) => (
          <span
            key={b.id}
            className="absolute rounded-full bg-white/40 border border-white/70 shadow-sm animate-bubbleRise block"
            style={{
              left: b.left,
              bottom: "-10px",
              width: `${b.size}px`,
              height: `${b.size}px`,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.duration}s`,
            }}
          />
        ))}
      </div>

      {/* ── 3. GLASS REFLECTION SHIMMER ── */}
      <div
        className="absolute inset-0 pointer-events-none z-20 opacity-40 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.7) 50%, transparent 100%)",
          transform: "skewX(-25deg) translateX(-160%)",
          animation: "liquidShimmer 3s infinite",
        }}
      />

      {/* ── 4. BUTTON TEXT & ICON ── */}
      <span className="relative z-30 flex items-center gap-2 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] font-extrabold tracking-wider">
        <FiShoppingBag size={15} className="stroke-[2.5] text-white" />
        {children}
      </span>
    </motion.button>
  );
}
