import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flag, ThumbsUp, Pin, MessageSquare, Edit2, Trash2 } from 'lucide-react';
import RatingStars from './RatingStars';
import VerifiedPurchaseBadge from './VerifiedPurchaseBadge';
import HelpfulButton from './HelpfulButton';
import ReviewGallery from './ReviewGallery';

export default function ReviewCard({
  review,
  currentUserId,
  onVoteHelpful,
  onReport,
  onEdit,
  onDelete,
}) {
  const [reported, setReported] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const isOwner = currentUserId && String(currentUserId) === String(review.user_id);

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      await onReport(review.id, reportReason);
      setReported(true);
      setShowReportModal(false);
    } catch {
      // Error handled upstream
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className={`neumorphic-card rounded-[28px] p-6 sm:p-8 border border-line dark:border-white/10 relative overflow-hidden transition-all duration-300 ${
        review.is_pinned ? 'border-[#FFD166]/40 bg-[#FFD166]/5' : ''
      }`}
    >
      {/* Pinned Badge */}
      {review.is_pinned && (
        <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFD166]/20 text-[#D97706] dark:text-[#FFD166] text-[10px] font-extrabold uppercase tracking-widest border border-[#FFD166]/30">
          <Pin size={12} /> Pinned Review
        </div>
      )}

      {/* User Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#6C4DFF] to-[#A855F7] p-0.5 shadow-md shrink-0">
            {review.user_avatar ? (
              <img
                src={review.user_avatar}
                alt={review.display_name}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <div className="w-full h-full bg-[#11111E] rounded-full flex items-center justify-center font-bold text-white text-sm">
                {(review.display_name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-ink dark:text-white text-sm">
                {review.display_name}
              </span>
              {review.is_verified && <VerifiedPurchaseBadge />}
            </div>

            <span className="text-[11px] text-ink/50 dark:text-white/40 font-medium">
              Reviewed on {new Date(review.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* Rating & Recommendation */}
      <div className="flex items-center gap-3 mb-3">
        <RatingStars rating={review.rating} size={15} />
        {review.recommend ? (
          <span className="text-xs font-bold text-emerald-500 flex items-center gap-1">
            <ThumbsUp size={12} /> Recommends this product
          </span>
        ) : (
          <span className="text-xs font-semibold text-rose-500">
            Does not recommend
          </span>
        )}
      </div>

      {/* Review Title */}
      {review.title && (
        <h4 className="font-serif italic text-lg font-bold text-ink dark:text-white mb-2 leading-snug">
          {review.title}
        </h4>
      )}

      {/* Review Body Text */}
      <p className="text-sm text-ink/80 dark:text-white/80 leading-relaxed font-light whitespace-pre-wrap mb-4">
        {review.comment}
      </p>

      {/* Image Gallery */}
      {review.images && review.images.length > 0 && (
        <ReviewGallery images={review.images} />
      )}

      {/* Official Admin Reply Box */}
      {review.admin_reply && (
        <div className="mt-4 p-4 rounded-2xl bg-[#6C4DFF]/10 border border-[#6C4DFF]/20 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[#6C4DFF] dark:text-[#FFD166] uppercase tracking-wider text-[10px]">
            <MessageSquare size={12} /> Official Luxora Response
          </div>
          <p className="text-ink/80 dark:text-white/80 leading-relaxed italic">
            "{review.admin_reply}"
          </p>
        </div>
      )}

      {/* Footer Actions: Helpful, Report, Owner Edit/Delete */}
      <div className="mt-6 pt-4 border-t border-line dark:border-white/10 flex items-center justify-between gap-4 flex-wrap">
        <HelpfulButton
          reviewId={review.id}
          count={review.helpful_count}
          hasVoted={review.has_voted_helpful}
          onVote={onVoteHelpful}
        />

        <div className="flex items-center gap-3 text-xs">
          {isOwner && onEdit && (
            <button
              onClick={() => onEdit(review)}
              className="text-blue-500 hover:text-blue-400 font-bold flex items-center gap-1"
            >
              <Edit2 size={13} /> Edit
            </button>
          )}

          {isOwner && onDelete && (
            <button
              onClick={() => onDelete(review.id)}
              className="text-red-500 hover:text-red-400 font-bold flex items-center gap-1"
            >
              <Trash2 size={13} /> Delete
            </button>
          )}

          {!isOwner && (
            <button
              onClick={() => setShowReportModal(true)}
              disabled={reported}
              className={`flex items-center gap-1 font-semibold transition-colors ${
                reported
                  ? 'text-red-400 cursor-default'
                  : 'text-ink/40 dark:text-white/40 hover:text-red-500'
              }`}
            >
              <Flag size={13} />
              {reported ? 'Reported' : 'Report'}
            </button>
          )}
        </div>
      </div>

      {/* Report Reason Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleReportSubmit}
            className="bg-surface dark:bg-[#141424] p-6 rounded-3xl border border-line dark:border-white/15 max-w-md w-full space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-ink dark:text-white">Report Review</h3>
            <p className="text-xs text-ink/60 dark:text-white/60">
              Why are you reporting this review?
            </p>
            <textarea
              required
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Spam, inappropriate content, false claims..."
              className="w-full p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-line dark:border-white/10 text-xs text-ink dark:text-white outline-none focus:border-[#6C4DFF]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-ink/60 dark:text-white/60 hover:bg-black/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-red-500 text-white hover:bg-red-600"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </motion.div>
  );
}
