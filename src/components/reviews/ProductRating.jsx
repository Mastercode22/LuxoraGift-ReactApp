import React from 'react';
import RatingStars from './RatingStars';

export default function ProductRating({
  rating = 5.0,
  reviewsCount = 0,
  size = 13,
  showCount = true,
  className = '',
}) {
  const numRating = Number(rating) || 5.0;
  const numCount = Number(reviewsCount) || 0;

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <RatingStars rating={numRating} size={size} />
      <span className="font-extrabold text-xs text-ink dark:text-white">
        {numRating.toFixed(1)}
      </span>
      {showCount && (
        <span className="text-[11px] font-medium text-ink/50 dark:text-white/40">
          ({numCount} {numCount === 1 ? 'Review' : 'Reviews'})
        </span>
      )}
    </div>
  );
}
