import React, { useState } from 'react';
import { useReviewSystem } from '../../hooks/useReviewSystem';
import RatingSummary from './RatingSummary';
import ReviewFilters from './ReviewFilters';
import ReviewSort from './ReviewSort';
import ReviewCard from './ReviewCard';
import ReviewSkeleton from './ReviewSkeleton';
import WriteReviewModal from './WriteReviewModal';
import { PenTool, MessageSquarePlus, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ReviewList({ product }) {
  const { user } = useAuth();
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);

  const {
    reviews,
    distribution,
    loading,
    error,
    filterStar,
    setFilterStar,
    photosOnly,
    setPhotosOnly,
    verifiedOnly,
    setVerifiedOnly,
    recommendedOnly,
    setRecommendedOnly,
    search,
    setSearch,
    sort,
    setSort,
    refresh,
    voteHelpful,
    reportReview,
  } = useReviewSystem(product?.id);

  if (!product) return null;

  return (
    <div id="reviews-section" className="space-y-10 my-16">
      {/* Header Title & Write Review Button */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-line dark:border-white/10 pb-6">
        <div>
          <span className="text-xs font-bold text-[#6C4DFF] dark:text-[#FFD166] uppercase tracking-widest">
            Verified Customer Ratings
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif italic text-ink dark:text-white mt-1">
            Customer Reviews
          </h2>
        </div>

        <button
          onClick={() => setIsWriteModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#6C4DFF]/30 hover:scale-105 transition-all self-start sm:self-auto"
        >
          <PenTool size={16} /> Write a Review
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && !distribution ? (
        <ReviewSkeleton />
      ) : (
        <>
          {/* Summary Breakdown Box */}
          <RatingSummary
            distribution={distribution}
            onSelectStar={setFilterStar}
            selectedStar={filterStar}
          />

          {/* Filters & Sorting Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <ReviewFilters
              filterStar={filterStar}
              setFilterStar={setFilterStar}
              photosOnly={photosOnly}
              setPhotosOnly={setPhotosOnly}
              verifiedOnly={verifiedOnly}
              setVerifiedOnly={setVerifiedOnly}
              recommendedOnly={recommendedOnly}
              setRecommendedOnly={setRecommendedOnly}
              totalCount={distribution?.total || reviews.length}
            />

            <ReviewSort value={sort} onChange={setSort} />
          </div>

          {/* Review List */}
          {reviews.length === 0 ? (
            <div className="p-12 text-center rounded-[32px] bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#6C4DFF]/15 text-[#6C4DFF] dark:text-[#FFD166] flex items-center justify-center mx-auto border border-[#6C4DFF]/30">
                <MessageSquarePlus size={28} />
              </div>
              <h3 className="text-xl font-bold text-ink dark:text-white">
                No Reviews Found
              </h3>
              <p className="text-xs text-ink/60 dark:text-white/60 max-w-md mx-auto">
                {filterStar || photosOnly || verifiedOnly || recommendedOnly
                  ? 'No reviews match your current filters. Try resetting your filter choices.'
                  : 'Be the first customer to review this luxury product! Your feedback helps shoppers worldwide.'}
              </p>
              <button
                onClick={() => setIsWriteModalOpen(true)}
                className="px-6 py-2.5 rounded-full bg-[#6C4DFF] text-white text-xs font-extrabold uppercase tracking-wider shadow-md hover:scale-105 transition-transform"
              >
                Write First Review
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((rev) => (
                <ReviewCard
                  key={rev.id}
                  review={rev}
                  currentUserId={user?.id}
                  onVoteHelpful={voteHelpful}
                  onReport={reportReview}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Write Review Modal */}
      <WriteReviewModal
        product={product}
        isOpen={isWriteModalOpen}
        onClose={() => setIsWriteModalOpen(false)}
        onSuccess={refresh}
      />
    </div>
  );
}
