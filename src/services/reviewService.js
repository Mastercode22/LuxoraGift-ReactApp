import { api } from './api';

export const reviewService = {
  /**
   * Fetch reviews for a product with filters & sorting
   */
  getReviews: async (productId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await api.get(`reviews/${productId}${query ? '?' + query : ''}`);
    return res.data || [];
  },

  /**
   * Fetch rating distribution metrics for a product
   */
  getDistribution: async (productId) => {
    const res = await api.get(`reviews/distribution/${productId}`);
    return res.data || null;
  },

  /**
   * Submit a new review
   */
  submitReview: async (reviewData) => {
    const res = await api.post('reviews', reviewData);
    return res.data;
  },

  /**
   * Edit an existing review
   */
  updateReview: async (id, reviewData) => {
    const res = await api.put(`reviews/${id}`, reviewData);
    return res.data;
  },

  /**
   * Delete a review
   */
  deleteReview: async (id) => {
    const res = await api.del(`reviews/${id}`);
    return res.data;
  },

  /**
   * Vote helpful on a review
   */
  voteHelpful: async (reviewId) => {
    const res = await api.post('reviews/helpful', { review_id: reviewId });
    return res.data;
  },

  /**
   * Report a review
   */
  reportReview: async (reviewId, reason = 'Inappropriate content') => {
    const res = await api.post('reviews/report', { review_id: reviewId, reason });
    return res.data;
  },

  /**
   * Admin: Fetch all reviews
   */
  fetchAllReviews: async () => {
    const res = await api.get('admin/reviews');
    return res.data || [];
  },

  /**
   * Admin: Moderate review (status, is_pinned, admin_reply)
   */
  moderateReview: async (id, data) => {
    const res = await api.put(`admin/reviews/${id}`, data);
    return res.data;
  },

  /**
   * Admin: Delete review
   */
  deleteAdminReview: async (id) => {
    const res = await api.del(`admin/reviews/${id}`);
    return res.data;
  }
};
