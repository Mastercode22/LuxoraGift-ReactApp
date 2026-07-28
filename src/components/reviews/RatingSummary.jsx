import React from 'react';
import RatingStars from './RatingStars';
import RatingProgressBar from './RatingProgressBar';
import { ThumbsUp, Sparkles } from 'lucide-react';

export default function RatingSummary({
  distribution,
  onSelectStar,
  selectedStar,
}) {
  if (!distribution) return null;

  const { average = 5.0, total = 0, recommended_percentage = 100, breakdown = {} } = distribution;

  return (
    <div className="neumorphic-card rounded-[32px] p-6 sm:p-10 border border-line dark:border-white/10 shadow-2xl relative overflow-hidden">
      {/* Gold hairline highlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-[2px] bg-gradient-to-r from-transparent via-[#FFD166] to-transparent" />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left Column: Big Rating Number */}
        <div className="md:col-span-5 flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-line dark:border-white/10">
          <span className="text-5xl sm:text-6xl font-extrabold text-ink dark:text-white tracking-tight">
            {Number(average).toFixed(1)}
          </span>

          <div className="my-2">
            <RatingStars rating={Number(average)} size={22} />
          </div>

          <p className="text-xs font-extrabold text-ink/60 dark:text-white/60 uppercase tracking-wider">
            Based on {total} {total === 1 ? 'Customer Review' : 'Customer Reviews'}
          </p>

          {/* Recommendation percentage badge */}
          {total > 0 && (
            <div className="mt-4 px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
              <ThumbsUp size={14} className="shrink-0" />
              <span>{recommended_percentage}% of buyers recommend this item</span>
            </div>
          )}
        </div>

        {/* Right Column: Rating Distribution Progress Bars */}
        <div className="md:col-span-7 space-y-1">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-ink/50 dark:text-white/40 mb-3 px-1">
            <span>Rating Breakdown</span>
            <span>Click bar to filter</span>
          </div>

          {[5, 4, 3, 2, 1].map((star) => {
            const data = breakdown[star] || { star, count: 0, percentage: 0 };
            return (
              <RatingProgressBar
                key={star}
                star={star}
                count={data.count}
                percentage={data.percentage}
                isSelected={selectedStar === star}
                onClick={() => onSelectStar(selectedStar === star ? null : star)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
