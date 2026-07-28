import React, { useState } from 'react';
import RatingStars from './RatingStars';

const STAR_LABELS = {
  1: 'Terrible — Unsatisfactory',
  2: 'Poor — Needs Improvement',
  3: 'Average — Met Expectations',
  4: 'Good — Highly Satisfied',
  5: 'Excellent — Luxora Quality!',
};

export default function StarSelector({ value = 5, onChange }) {
  const [hoverVal, setHoverVal] = useState(0);

  const displayVal = hoverVal || value;

  return (
    <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-black/5 dark:bg-black/40 border border-line dark:border-white/10">
      <RatingStars
        rating={value}
        size={32}
        interactive
        onRate={onChange}
        hoverRating={hoverVal}
        onHover={setHoverVal}
        onLeave={() => setHoverVal(0)}
      />
      <span className="text-xs font-extrabold uppercase tracking-wider text-[#6C4DFF] dark:text-[#FFD166] h-5">
        {STAR_LABELS[displayVal] || 'Tap to Rate'}
      </span>
    </div>
  );
}
