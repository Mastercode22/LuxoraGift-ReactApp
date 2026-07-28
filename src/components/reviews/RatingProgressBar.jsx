import React from 'react';
import { motion } from 'framer-motion';

export default function RatingProgressBar({
  star,
  count,
  percentage,
  onClick,
  isSelected,
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 group text-xs font-semibold p-1.5 rounded-xl transition-all ${
        isSelected
          ? 'bg-[#6C4DFF]/15 border border-[#6C4DFF]/30'
          : 'hover:bg-black/5 dark:hover:bg-white/5'
      }`}
    >
      <span className="w-12 text-left font-bold text-ink/70 dark:text-white/70 group-hover:text-[#6C4DFF] dark:group-hover:text-[#FFD166] transition-colors shrink-0">
        {star} Stars
      </span>

      <div className="flex-1 h-2.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden p-0.5 border border-line dark:border-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full rounded-full ${
            isSelected
              ? 'bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166]'
              : 'bg-gradient-to-r from-[#FFD166] to-[#F59E0B]'
          }`}
        />
      </div>

      <div className="w-16 text-right font-mono text-[11px] text-ink/50 dark:text-white/50 shrink-0">
        <span>{percentage}%</span>
        <span className="text-[10px] ml-1 opacity-70">({count})</span>
      </div>
    </button>
  );
}
