import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiStar, FiCheck, FiX, FiTrash2, FiSearch,
  FiRefreshCw, FiShield, FiChevronLeft, FiChevronRight, FiFilter,
  FiMessageSquare, FiDownload, FiFlag
} from "react-icons/fi";
import { Pin } from "lucide-react";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";

const PAGE_SIZE = 10;

const STATUS_STYLES = {
  approved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  pending:  "bg-amber-500/15 text-amber-400 border-amber-500/30",
  rejected: "bg-rose-500/15 text-rose-400 border-rose-500/30",
};

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterStar, setFilterStar] = useState("all");
  const [filterReported, setFilterReported] = useState(false);
  const [page, setPage] = useState(1);
  const [actionId, setActionId] = useState(null);

  // Reply Modal State
  const [replyingReview, setReplyingReview] = useState(null);
  const [adminReplyText, setAdminReplyText] = useState("");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.fetchAllReviews();
      setReviews(data);
    } catch {
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadReviews(); }, [loadReviews]);

  const handleStatus = async (id, status) => {
    setActionId(id);
    try {
      await adminService.updateReviewStatus(id, { status });
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      toast.success(`Review status updated to ${status}`);
    } catch {
      toast.error("Failed to update review status");
    } finally {
      setActionId(null);
    }
  };

  const handlePinToggle = async (review) => {
    setActionId(review.id);
    const newPinned = !review.is_pinned;
    try {
      await adminService.updateReviewStatus(review.id, { is_pinned: newPinned ? 1 : 0 });
      setReviews(prev => prev.map(r => r.id === review.id ? { ...r, is_pinned: newPinned } : r));
      toast.success(newPinned ? "Review pinned to top!" : "Review unpinned");
    } catch {
      toast.error("Failed to pin review");
    } finally {
      setActionId(null);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyingReview) return;
    setActionId(replyingReview.id);
    try {
      await adminService.updateReviewStatus(replyingReview.id, { admin_reply: adminReplyText });
      setReviews(prev => prev.map(r => r.id === replyingReview.id ? { ...r, admin_reply: adminReplyText } : r));
      toast.success("Public reply posted!");
      setReplyingReview(null);
      setAdminReplyText("");
    } catch {
      toast.error("Failed to post reply");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this review permanently?")) return;
    setActionId(id);
    try {
      await adminService.deleteReview(id);
      setReviews(prev => prev.filter(r => r.id !== id));
      toast.success("Review deleted permanently");
    } catch {
      toast.error("Failed to delete review");
    } finally {
      setActionId(null);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (reviews.length === 0) {
      toast.error("No reviews to export.");
      return;
    }
    const headers = ["ID", "Product", "User", "Rating", "Title", "Comment", "Status", "Verified", "Helpful Votes", "Report Count", "Created At"];
    const rows = reviews.map(r => [
      r.id,
      `"${(r.product_name || '').replace(/"/g, '""')}"`,
      `"${(r.user_name || 'Anonymous').replace(/"/g, '""')}"`,
      r.rating,
      `"${(r.title || '').replace(/"/g, '""')}"`,
      `"${(r.comment || '').replace(/"/g, '""')}"`,
      r.status,
      r.is_verified ? "Yes" : "No",
      r.helpful_count || 0,
      r.report_count || 0,
      r.created_at
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `luxoragift_reviews_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Reviews exported to CSV!");
  };

  const filtered = reviews.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (r.user_name || "").toLowerCase().includes(q) ||
      (r.product_name || "").toLowerCase().includes(q) ||
      (r.comment || "").toLowerCase().includes(q) ||
      (r.title || "").toLowerCase().includes(q);
    const matchStatus = filterStatus === "all" || r.status === filterStatus;
    const matchStar = filterStar === "all" || String(r.rating) === String(filterStar);
    const matchReported = !filterReported || (r.report_count && r.report_count > 0);
    return matchSearch && matchStatus && matchStar && matchReported;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Analytics Metrics
  const totalCount = reviews.length;
  const pendingCount = reviews.filter(r => r.status === "pending").length;
  const reportedCount = reviews.filter(r => r.report_count > 0).length;
  const avgRating = totalCount > 0 ? (reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / totalCount).toFixed(1) : "5.0";

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Feedback Moderation</span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Product Reviews & Analytics</h1>
          <p className="text-xs text-white/50 mt-1">
            {loading ? "Loading..." : `${filtered.length} matching reviews`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold hover:bg-emerald-500/30 transition-colors"
          >
            <FiDownload size={13} /> Export CSV
          </button>
          <button
            onClick={loadReviews}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/10 transition-colors"
          >
            <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {/* Analytics Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#141424]/80 border border-white/10 space-y-1">
          <span className="text-[10px] font-extrabold uppercase text-white/40">Total Reviews</span>
          <div className="text-2xl font-extrabold text-white">{totalCount}</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#141424]/80 border border-white/10 space-y-1">
          <span className="text-[10px] font-extrabold uppercase text-amber-400">Average Store Rating</span>
          <div className="text-2xl font-extrabold text-amber-400 flex items-center gap-1">
            <FiStar fill="currentColor" size={20} /> {avgRating}
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-[#141424]/80 border border-white/10 space-y-1">
          <span className="text-[10px] font-extrabold uppercase text-yellow-400">Pending Review Queue</span>
          <div className="text-2xl font-extrabold text-yellow-400">{pendingCount}</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#141424]/80 border border-white/10 space-y-1">
          <span className="text-[10px] font-extrabold uppercase text-red-400">Flagged / Reported</span>
          <div className="text-2xl font-extrabold text-red-400">{reportedCount}</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 rounded-2xl bg-[#141424]/80 border border-white/10 flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="relative w-full lg:w-80">
          <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search user, product, comment..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-xs text-white placeholder-white/40 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          {/* Status filter */}
          {["all", "pending", "approved", "rejected"].map(s => (
            <button
              key={s}
              onClick={() => { setFilterStatus(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider transition-all ${
                filterStatus === s
                  ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
              }`}
            >{s}</button>
          ))}

          {/* Star filter */}
          <select
            value={filterStar}
            onChange={e => { setFilterStar(e.target.value); setPage(1); }}
            className="px-3 py-1.5 rounded-full bg-[#141424] border border-white/10 text-xs font-bold text-white outline-none"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>

          {/* Reported Only toggle */}
          <button
            onClick={() => { setFilterReported(!filterReported); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase flex items-center gap-1 transition-all ${
              filterReported
                ? "bg-red-500/20 text-red-400 border border-red-500/40"
                : "bg-white/5 text-white/50 hover:bg-white/10"
            }`}
          >
            <FiFlag size={11} /> Reported Only
          </button>
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-6 rounded-3xl bg-[#141424]/90 border border-white/10 animate-pulse space-y-3">
              <div className="h-4 bg-white/10 rounded w-1/3" />
              <div className="h-3 bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : paged.length === 0 ? (
        <div className="text-center py-16 text-white/40">No reviews match your filter criteria.</div>
      ) : (
        <div className="space-y-4">
          {paged.map(r => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-5 rounded-3xl bg-[#141424]/90 border shadow-xl space-y-4 relative ${
                r.is_pinned ? 'border-[#FFD166]/40 bg-[#FFD166]/5' : 'border-white/10'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                {/* Product Info */}
                <div className="flex items-center gap-3 shrink-0">
                  {r.product_image && (
                    <img src={r.product_image} alt={r.product_name} className="w-12 h-12 rounded-xl object-cover border border-white/10 bg-white/5" />
                  )}
                  <div>
                    <div className="text-[10px] text-white/40 uppercase font-bold">Product</div>
                    <div className="text-xs font-bold text-[#6C4DFF]">{r.product_name || "Unknown Product"}</div>
                  </div>
                </div>

                {/* Review Body */}
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-white text-sm">{r.user_name || r.nickname || "Anonymous"}</span>
                      {r.is_verified && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <FiShield size={10} /> Verified Buyer
                        </span>
                      )}
                      <span className="text-amber-400 text-xs font-bold">{"★".repeat(Number(r.rating || 0))}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_STYLES[r.status] || STATUS_STYLES.pending}`}>
                        {r.status || "pending"}
                      </span>
                      {r.report_count > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1">
                          <FiFlag size={10} /> {r.report_count} Reported
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-white/30">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>

                  {r.title && <div className="text-xs font-bold text-white italic">"{r.title}"</div>}
                  <p className="text-xs text-white/80 leading-relaxed font-light">"{r.comment}"</p>

                  {/* Public Admin Reply display */}
                  {r.admin_reply && (
                    <div className="p-3 rounded-xl bg-[#6C4DFF]/15 border border-[#6C4DFF]/30 text-xs text-white/90 space-y-1">
                      <div className="text-[9px] font-extrabold uppercase text-[#6C4DFF]">Admin Reply:</div>
                      <p className="italic text-xs">"{r.admin_reply}"</p>
                    </div>
                  )}
                </div>

                {/* Moderation Actions */}
                <div className="flex items-center gap-1.5 shrink-0 self-end md:self-start">
                  {/* Pin Toggle */}
                  <button
                    disabled={actionId === r.id}
                    onClick={() => handlePinToggle(r)}
                    title={r.is_pinned ? "Unpin Review" : "Pin Review to Top"}
                    className={`p-2 rounded-lg transition-colors ${
                      r.is_pinned
                        ? "bg-[#FFD166]/20 text-[#FFD166] border border-[#FFD166]/30"
                        : "bg-white/5 hover:bg-white/10 text-white/40 hover:text-white"
                    }`}
                  >
                    <Pin size={14} />
                  </button>

                  {/* Public Reply Button */}
                  <button
                    onClick={() => { setReplyingReview(r); setAdminReplyText(r.admin_reply || ""); }}
                    title="Reply Publicly"
                    className="p-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 transition-colors"
                  >
                    <FiMessageSquare size={14} />
                  </button>

                  {/* Approve */}
                  {r.status !== "approved" && (
                    <button
                      disabled={actionId === r.id}
                      onClick={() => handleStatus(r.id, "approved")}
                      title="Approve"
                      className="p-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition-colors"
                    >
                      <FiCheck size={14} />
                    </button>
                  )}

                  {/* Reject / Hide */}
                  {r.status !== "rejected" && (
                    <button
                      disabled={actionId === r.id}
                      onClick={() => handleStatus(r.id, "rejected")}
                      title="Reject / Hide"
                      className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 transition-colors"
                    >
                      <FiX size={14} />
                    </button>
                  )}

                  {/* Delete */}
                  <button
                    disabled={actionId === r.id}
                    onClick={() => handleDelete(r.id)}
                    title="Delete Permanently"
                    className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-2">
          <span className="text-xs text-white/40">Page {page} of {totalPages}</span>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 disabled:opacity-30 transition-colors"><FiChevronLeft size={14} /></button>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 disabled:opacity-30 transition-colors"><FiChevronRight size={14} /></button>
          </div>
        </div>
      )}

      {/* Reply Modal */}
      {replyingReview && (
        <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleReplySubmit}
            className="bg-[#141424] p-6 rounded-3xl border border-white/15 max-w-lg w-full space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-white">Public Admin Reply</h3>
            <p className="text-xs text-white/60">
              Posting a reply to review by <span className="font-bold text-[#6C4DFF]">{replyingReview.user_name || replyingReview.nickname || 'Customer'}</span>
            </p>

            <textarea
              required
              rows={4}
              value={adminReplyText}
              onChange={(e) => setAdminReplyText(e.target.value)}
              placeholder="Thank you for your feedback! We are thrilled that you enjoyed your Luxora purchase..."
              className="w-full p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-white outline-none focus:border-[#6C4DFF]"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReplyingReview(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white/60 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white hover:opacity-90"
              >
                Post Official Reply
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
