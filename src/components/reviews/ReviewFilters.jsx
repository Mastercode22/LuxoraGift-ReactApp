import React from 'react';
import { Camera, ShieldCheck, ThumbsUp, Star, Filter } from 'lucide-react';

export default function ReviewFilters({
  filterStar,
  setFilterStar,
  photosOnly,
  setPhotosOnly,
  verifiedOnly,
  setVerifiedOnly,
  recommendedOnly,
  setRecommendedOnly,
  totalCount = 0,
}) {
  const activeCount =
    (filterStar ? 1 : 0) +
    (photosOnly ? 1 : 0) +
    (verifiedOnly ? 1 : 0) +
    (recommendedOnly ? 1 : 0);

  const resetFilters = () => {
    setFilterStar(null);
    setPhotosOnly(false);
    setVerifiedOnly(false);
    setRecommendedOnly(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-black/5 dark:bg-black/40 border border-line dark:border-white/10">
      <span className="text-xs font-bold text-ink/50 dark:text-white/40 uppercase tracking-wider flex items-center gap-1 mr-1">
        <Filter size={13} /> Filter:
      </span>

      {/* All reviews pill */}
      <button
        onClick={resetFilters}
        className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all ${
          activeCount === 0
            ? 'bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow'
            : 'bg-black/5 dark:bg-white/5 text-ink/60 dark:text-white/60 hover:text-ink dark:hover:text-white'
        }`}
      >
        All ({totalCount})
      </button>

      {/* Star pills 5★ down to 1★ */}
      {[5, 4, 3, 2, 1].map((s) => (
        <button
          key={s}
          onClick={() => setFilterStar(filterStar === s ? null : s)}
          className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${
            filterStar === s
              ? 'bg-[#FFD166] text-black shadow font-extrabold'
              : 'bg-black/5 dark:bg-white/5 text-ink/60 dark:text-white/60 hover:text-ink dark:hover:text-white'
          }`}
        >
          {s} <Star size={11} fill="currentColor" />
        </button>
      ))}

      <div className="w-px h-5 bg-line dark:bg-white/10 mx-1 hidden sm:block" />

      {/* With Photos filter */}
      <button
        onClick={() => setPhotosOnly(!photosOnly)}
        className={`px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
          photosOnly
            ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
            : 'bg-black/5 dark:bg-white/5 text-ink/60 dark:text-white/60 hover:text-ink dark:hover:text-white'
        }`}
      >
        <Camera size={13} /> With Photos
      </button>

      {/* Verified Buyers filter */}
      <button
        onClick={() => setVerifiedOnly(!verifiedOnly)}
        className={`px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
          verifiedOnly
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            : 'bg-black/5 dark:bg-white/5 text-ink/60 dark:text-white/60 hover:text-ink dark:hover:text-white'
        }`}
      >
        <ShieldCheck size={13} /> Verified Only
      </button>

      {/* Recommended filter */}
      <button
        onClick={() => setRecommendedOnly(!recommendedOnly)}
        className={`px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
          recommendedOnly
            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            : 'bg-black/5 dark:bg-white/5 text-ink/60 dark:text-white/60 hover:text-ink dark:hover:text-white'
        }`}
      >
        <ThumbsUp size={13} /> Recommended
      </button>

      {activeCount > 0 && (
        <button
          onClick={resetFilters}
          className="text-xs font-bold text-red-500 hover:underline ml-auto"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
}
