import React from 'react';
import { Star } from 'lucide-react';

export default function RatingStars({
  rating = 5,
  maxStars = 5,
  size = 16,
  interactive = false,
  onRate,
  hoverRating,
  onHover,
  onLeave,
  className = '',
}) {
  const currentRating = hoverRating || rating;

  return (
    <div
      className={`inline-flex items-center gap-0.5 ${className}`}
      onMouseLeave={interactive ? onLeave : undefined}
    >
      {Array.from({ length: maxStars }).map((_, index) => {
        const starValue = index + 1;
        const isFull = currentRating >= starValue;
        const isHalf = !isFull && currentRating >= starValue - 0.5;

        return (
          <button
            key={index}
            type={interactive ? 'button' : undefined}
            disabled={!interactive}
            onClick={interactive && onRate ? () => onRate(starValue) : undefined}
            onMouseEnter={interactive && onHover ? () => onHover(starValue) : undefined}
            className={`transition-transform duration-150 ${
              interactive ? 'cursor-pointer hover:scale-125 focus:outline-none' : 'cursor-default'
            }`}
          >
            <div className="relative">
              {/* Background star (empty) */}
              <Star
                size={size}
                className="text-gray-300 dark:text-white/20"
                fill="none"
              />

              {/* Full or Half Star overlay */}
              {(isFull || isHalf) && (
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: isHalf ? '50%' : '100%' }}
                >
                  <Star
                    size={size}
                    className="text-[#FFD166] drop-shadow-[0_0_8px_rgba(255,209,102,0.6)]"
                    fill="currentColor"
                  />
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
