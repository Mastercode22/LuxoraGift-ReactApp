import React, { useState } from 'react';
import { ThumbsUp } from 'lucide-react';

export default function HelpfulButton({
  reviewId,
  count = 0,
  hasVoted = false,
  onVote,
}) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (hasVoted || loading) return;
    setLoading(true);
    try {
      await onVote(reviewId);
    } catch {
      // Error handled upstream
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={hasVoted || loading}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
        hasVoted
          ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 cursor-default'
          : 'bg-black/5 dark:bg-white/5 text-ink/70 dark:text-white/70 hover:text-[#6C4DFF] dark:hover:text-[#FFD166] border border-line dark:border-white/10 hover:border-[#6C4DFF]/40 hover:scale-105 active:scale-95'
      }`}
      title={hasVoted ? 'You marked this review as helpful' : 'Mark as helpful'}
    >
      <ThumbsUp
        size={14}
        className={`${hasVoted ? 'fill-current' : ''} ${loading ? 'animate-bounce' : ''}`}
      />
      <span>Helpful</span>
      {count > 0 && <span className="font-mono text-[11px]">({count})</span>}
    </button>
  );
}
