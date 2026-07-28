import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiStar, FiCheck, FiX, FiTrash2, FiSearch,
  FiRefreshCw, FiShield, FiChevronLeft, FiChevronRight, FiFilter
} from "react-icons/fi";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";

const PAGE_SIZE = 12;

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
  const [page, setPage] = useState(1);
  const [actionId, setActionId] = useState(null);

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
      toast.success(`Review ${status}`);
    } catch {
      toast.error("Failed to update review");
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
      toast.success("Review deleted");
    } catch {
      toast.error("Failed to delete review");
    } finally {
      setActionId(null);
    }
  };

  const filtered = reviews.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (r.user_name || "").toLowerCase().includes(q) ||
      (r.product_name || "").toLowerCase().includes(q) ||
      (r.comment || "").toLowerCase().includes(q);
    const matchStatus = filterStatus === "all" || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const pendingCount = reviews.filter(r => r.status === "pending").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Feedback Moderation</span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Product Reviews & Ratings</h1>
          <p className="text-xs text-white/50 mt-1">
            {loading ? "Loading..." : `${filtered.length} reviews`}
            {pendingCount > 0 && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold text-[10px]">
                {pendingCount} pending
              </span>
            )}
          </p>
        </div>
        <button onClick={loadReviews} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/10 transition-colors">
          <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-[#141424]/80 border border-white/10 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative w-full sm:w-80">
          <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search by user, product, or comment..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-xs text-white placeholder-white/40 outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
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
        </div>
      </div>

      {/* Reviews */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-6 rounded-3xl bg-[#141424]/90 border border-white/10 animate-pulse space-y-3">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-white/10 rounded w-1/3" />
                  <div className="h-2 bg-white/5 rounded w-1/2" />
                  <div className="h-2 bg-white/5 rounded w-3/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : paged.length === 0 ? (
        <div className="text-center py-16 text-white/40">No reviews found.</div>
      ) : (
        <div className="space-y-4">
          {paged.map(r => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                {/* Product */}
                <div className="flex items-center gap-3 shrink-0">
                  {r.product_image && (
                    <img src={r.product_image} alt={r.product_name} className="w-12 h-12 rounded-xl object-cover border border-white/10 bg-white/5" />
                  )}
                  <div>
                    <div className="text-[10px] text-white/40 uppercase font-bold">Product</div>
                    <div className="text-xs font-bold text-[#6C4DFF]">{r.product_name || "Unknown Product"}</div>
                  </div>
                </div>

                {/* Review body */}
                <div className="flex-1">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white text-sm">{r.user_name || "Anonymous"}</span>
                      <span className="text-amber-400 text-xs font-bold">{"★".repeat(Number(r.rating || 0))}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_STYLES[r.status] || STATUS_STYLES.pending}`}>
                        {r.status || "pending"}
                      </span>
                    </div>
                    <span className="text-[10px] text-white/30">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-white/70 italic mt-2 leading-relaxed">"{r.comment}"</p>
                  {r.user_email && (
                    <p className="text-[10px] text-white/30 mt-1">{r.user_email}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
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
                  {r.status !== "rejected" && (
                    <button
                      disabled={actionId === r.id}
                      onClick={() => handleStatus(r.id, "rejected")}
                      title="Reject"
                      className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 transition-colors"
                    >
                      <FiX size={14} />
                    </button>
                  )}
                  <button
                    disabled={actionId === r.id}
                    onClick={() => handleDelete(r.id)}
                    title="Delete"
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
    </div>
  );
}
