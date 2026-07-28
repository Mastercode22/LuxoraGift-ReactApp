import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Check, AlertCircle, ThumbsUp, ThumbsDown, Lock } from 'lucide-react';
import StarSelector from './StarSelector';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { reviewService } from '../../services/reviewService';
import { adminService } from '../../services/adminService';

const MAX_CHARS = 1000;

export default function WriteReviewModal({
  product,
  isOpen,
  onClose,
  onSuccess,
}) {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [recommend, setRecommend] = useState(true);
  const [nickname, setNickname] = useState(user?.name || '');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  // If user is guest, prompt login redirect
  if (!isAuthenticated) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface dark:bg-[#141424] p-8 rounded-[32px] border border-line dark:border-white/15 max-w-md w-full text-center space-y-6 shadow-2xl relative"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-ink/60 dark:text-white/60 hover:text-ink"
            >
              <X size={16} />
            </button>

            <div className="w-16 h-16 rounded-full bg-[#6C4DFF]/15 text-[#6C4DFF] dark:text-[#FFD166] flex items-center justify-center mx-auto border border-[#6C4DFF]/30">
              <Lock size={28} />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-ink dark:text-white">Authentication Required</h3>
              <p className="text-xs text-ink/60 dark:text-white/60 leading-relaxed">
                Only verified accounts can submit reviews. Please log in or create an account to share your feedback.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  onClose();
                  navigate('/auth');
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-95"
              >
                Log In to Leave a Review
              </button>
              <button
                onClick={onClose}
                className="w-full py-3 rounded-2xl border border-line dark:border-white/15 text-xs font-bold text-ink/70 dark:text-white/70"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // Handle Multi Image Uploads
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setErrorMsg('');

    try {
      const uploadedUrls = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('category', 'reviews');

        const data = await adminService.uploadImage(formData);
        if (data?.url) {
          uploadedUrls.push(data.url);
        }
      }
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, 5));
    } catch (err) {
      setErrorMsg('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!comment.trim()) {
      setErrorMsg('Please write your review thoughts.');
      return;
    }

    setSubmitting(true);

    try {
      await reviewService.submitReview({
        product_id: product.id,
        rating,
        title,
        comment,
        recommend,
        nickname: nickname || user?.name || 'Customer',
        is_anonymous: isAnonymous ? 1 : 0,
        images,
      });

      setSubmittedSuccess(true);

      // Dispatch global live update event
      window.dispatchEvent(
        new CustomEvent('luxora_review_submitted', {
          detail: { productId: String(product.id) },
        })
      );

      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1800);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-surface dark:bg-[#141424] rounded-[36px] border border-line dark:border-white/15 max-w-xl w-full p-6 sm:p-10 shadow-2xl relative my-8"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-ink/60 dark:text-white/60 hover:text-ink transition-colors"
          >
            <X size={18} />
          </button>

          {/* Animated Success Message */}
          {submittedSuccess ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="py-12 text-center space-y-4"
            >
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center mx-auto">
                <Check size={40} className="animate-bounce" />
              </div>
              <h3 className="text-2xl font-serif italic font-bold text-ink dark:text-white">
                Review Published!
              </h3>
              <p className="text-xs text-ink/60 dark:text-white/60 max-w-sm mx-auto">
                Thank you for your valuable feedback! Your review has been added live to this product page.
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Header */}
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF] dark:text-[#FFD166]">
                  Verified Feedback
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif italic font-bold text-ink dark:text-white mt-0.5">
                  Review "{product?.name}"
                </h2>
              </div>

              {/* Error alert */}
              {errorMsg && (
                <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Star Rating Selector */}
              <StarSelector value={rating} onChange={setRating} />

              {/* Review Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-ink/70 dark:text-white/70">
                  Review Headline / Title
                </label>
                <input
                  type="text"
                  placeholder="e.g., Absolute Perfection! Exceeded my expectations"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-line dark:border-white/10 text-xs text-ink dark:text-white outline-none focus:border-[#6C4DFF]"
                />
              </div>

              {/* Review Text */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
                  <label className="text-ink/70 dark:text-white/70">Written Review</label>
                  <span
                    className={`font-mono text-[10px] ${
                      comment.length > MAX_CHARS ? 'text-red-500' : 'text-ink/40 dark:text-white/40'
                    }`}
                  >
                    {comment.length} / {MAX_CHARS}
                  </span>
                </div>
                <textarea
                  required
                  rows={4}
                  maxLength={MAX_CHARS}
                  placeholder="What did you love or dislike about this luxury item? Mention craftsmanship, packaging, delivery..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-line dark:border-white/10 text-xs text-ink dark:text-white outline-none focus:border-[#6C4DFF] resize-none"
                />
              </div>

              {/* Would Recommend? */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-ink/70 dark:text-white/70 block">
                  Would you recommend this item to a friend?
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setRecommend(true)}
                    className={`flex-1 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                      recommend
                        ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/40 shadow-sm'
                        : 'bg-black/5 dark:bg-white/5 text-ink/60 dark:text-white/60 border-line dark:border-white/10'
                    }`}
                  >
                    <ThumbsUp size={15} /> Yes, I recommend
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecommend(false)}
                    className={`flex-1 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                      !recommend
                        ? 'bg-rose-500/20 text-rose-500 border-rose-500/40 shadow-sm'
                        : 'bg-black/5 dark:bg-white/5 text-ink/60 dark:text-white/60 border-line dark:border-white/10'
                    }`}
                  >
                    <ThumbsDown size={15} /> No, I do not
                  </button>
                </div>
              </div>

              {/* Upload Images (Multiple) */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-ink/70 dark:text-white/70 block">
                  Attach Customer Photos (Optional, up to 5)
                </label>
                <div className="flex flex-wrap gap-2 items-center">
                  {images.map((url, i) => (
                    <div
                      key={i}
                      className="relative w-16 h-16 rounded-2xl overflow-hidden border border-line dark:border-white/15"
                    >
                      <img src={url} alt={`Upload ${i}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(i)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center text-xs hover:bg-red-500"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  {images.length < 5 && (
                    <label className="w-16 h-16 rounded-2xl border-2 border-dashed border-line dark:border-white/20 hover:border-[#6C4DFF] flex flex-col items-center justify-center cursor-pointer text-ink/40 dark:text-white/40 hover:text-[#6C4DFF] transition-colors">
                      <Upload size={18} />
                      <span className="text-[9px] font-bold mt-1">Add</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Display Nickname & Anonymous Checkbox */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-ink/60 dark:text-white/60">Display Nickname</label>
                  <input
                    type="text"
                    disabled={isAnonymous}
                    value={isAnonymous ? 'Anonymous' : nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-line dark:border-white/10 text-xs text-ink dark:text-white outline-none disabled:opacity-40"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-ink/70 dark:text-white/70 cursor-pointer self-end pb-2">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#6C4DFF]"
                  />
                  Post Anonymously
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || uploading}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#6C4DFF]/30 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50"
              >
                {submitting ? 'Publishing Review...' : 'Submit Verified Review'}
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
