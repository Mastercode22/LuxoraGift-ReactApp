import { useState, useEffect, useCallback } from 'react';
import { reviewService } from '../services/reviewService';

export function useReviewSystem(productId) {
  const [reviews, setReviews] = useState([]);
  const [distribution, setDistribution] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & sorting state
  const [filterStar, setFilterStar] = useState(null); // 1-5 or null
  const [photosOnly, setPhotosOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [recommendedOnly, setRecommendedOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest'); // newest, oldest, highest, lowest, helpful

  const loadData = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const params = {
        sort,
        ...(filterStar ? { star: filterStar } : {}),
        ...(photosOnly ? { photos_only: 'true' } : {}),
        ...(verifiedOnly ? { verified_only: 'true' } : {}),
        ...(recommendedOnly ? { recommended_only: 'true' } : {}),
        ...(search ? { search } : {}),
      };

      const [revs, dist] = await Promise.all([
        reviewService.getReviews(productId, params),
        reviewService.getDistribution(productId),
      ]);

      setReviews(revs || []);
      setDistribution(dist || null);
    } catch (err) {
      console.error('Failed to load review system data:', err);
      setError(err.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [productId, filterStar, photosOnly, verifiedOnly, recommendedOnly, search, sort]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Listen for global live updates across components
  useEffect(() => {
    const handleLiveUpdate = (e) => {
      if (e.detail?.productId === String(productId) || !e.detail?.productId) {
        loadData();
      }
    };
    window.addEventListener('luxora_review_submitted', handleLiveUpdate);
    return () => window.removeEventListener('luxora_review_submitted', handleLiveUpdate);
  }, [productId, loadData]);

  // Optimistic Helpful Vote
  const voteHelpful = async (reviewId) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, helpful_count: r.helpful_count + 1, has_voted_helpful: true }
          : r
      )
    );
    try {
      await reviewService.voteHelpful(reviewId);
    } catch (err) {
      // Revert if error
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, helpful_count: r.helpful_count - 1, has_voted_helpful: false }
            : r
        )
      );
      throw err;
    }
  };

  // Report Review
  const reportReview = async (reviewId, reason) => {
    await reviewService.reportReview(reviewId, reason);
  };

  return {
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
    refresh: loadData,
    voteHelpful,
    reportReview,
  };
}
