import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiTag, FiPlus, FiTrash2, FiEdit3, FiX, FiRefreshCw,
  FiCheckCircle, FiSearch, FiPercent, FiDollarSign
} from "react-icons/fi";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";

const EMPTY_FORM = {
  code: "",
  discount_type: "percentage",
  discount_value: "",
  min_order_amount: "",
  expires_at: "",
  usage_limit: "",
  status: "active",
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.fetchAllCoupons();
      setCoupons(data);
    } catch {
      toast.error("Failed to load coupons");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCoupons(); }, [loadCoupons]);

  const openAdd = () => {
    setEditingCoupon(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (coupon) => {
    setEditingCoupon(coupon);
    setForm({
      code: coupon.code || "",
      discount_type: coupon.discount_type || "percentage",
      discount_value: coupon.discount_value || "",
      min_order_amount: coupon.min_order_amount || "",
      expires_at: coupon.expires_at ? coupon.expires_at.slice(0, 10) : "",
      usage_limit: coupon.usage_limit || "",
      status: coupon.status || "active",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code) { toast.error("Coupon code is required"); return; }
    setSaving(true);
    try {
      if (editingCoupon) {
        await adminService.updateCoupon(editingCoupon.id, form);
        toast.success("Coupon updated");
      } else {
        await adminService.saveCoupon(form);
        toast.success("Coupon created");
      }
      setIsModalOpen(false);
      loadCoupons();
    } catch (err) {
      toast.error(err.message || "Failed to save coupon");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this coupon?")) return;
    setDeletingId(id);
    try {
      await adminService.deleteCoupon(id);
      setCoupons(prev => prev.filter(c => c.id !== id));
      toast.success("Coupon deleted");
    } catch {
      toast.error("Failed to delete coupon");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleStatus = async (coupon) => {
    const newStatus = coupon.status === "active" ? "inactive" : "active";
    try {
      await adminService.updateCoupon(coupon.id, { status: newStatus });
      setCoupons(prev => prev.map(c => c.id === coupon.id ? { ...c, status: newStatus } : c));
      toast.success(`Coupon ${newStatus}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const filtered = coupons.filter(c => {
    const q = search.toLowerCase();
    return !q || (c.code || "").toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Promotions Engine</span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Coupons & Discounts</h1>
          <p className="text-xs text-white/50 mt-1">
            {loading ? "Loading..." : `${coupons.length} coupon${coupons.length !== 1 ? "s" : ""} configured`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={loadCoupons} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/10 transition-colors">
            <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#6C4DFF]/30 hover:scale-105 transition-transform"
          >
            <FiPlus size={15} /> New Coupon
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 rounded-2xl bg-[#141424]/80 border border-white/10">
        <div className="relative w-full sm:w-80">
          <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search coupon code..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-xs text-white placeholder-white/40 outline-none"
          />
        </div>
      </div>

      {/* Coupon Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-6 rounded-3xl bg-[#141424]/90 border border-white/10 animate-pulse space-y-4">
              <div className="h-6 bg-white/10 rounded-xl w-1/2" />
              <div className="h-3 bg-white/5 rounded w-3/4" />
              <div className="h-3 bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/40">
          {search ? "No coupons match your search." : "No coupons yet. Create your first one!"}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(c => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl space-y-4 relative"
            >
              {/* Status indicator line */}
              <div className={`absolute top-0 left-6 right-6 h-0.5 rounded-full ${c.status === "active" ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7]" : "bg-white/10"}`} />

              <div className="flex items-center justify-between pt-1">
                <span className="font-mono font-black text-lg text-[#FFD166] tracking-wider px-3 py-1 rounded-xl bg-white/5 border border-white/10">
                  {c.code}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleToggleStatus(c)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all ${
                      c.status === "active"
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-white/5 text-white/40 border-white/10"
                    }`}
                  >
                    {c.status === "active" ? "Active" : "Inactive"}
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs text-white/70">
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span className="font-black text-white">
                    {c.discount_type === "percentage" ? `${c.discount_value}%` : `$${c.discount_value}`}
                    <span className="ml-1 text-white/40 font-normal">({c.discount_type})</span>
                  </span>
                </div>
                {c.min_order_amount > 0 && (
                  <div className="flex justify-between">
                    <span>Min Order</span>
                    <span className="font-bold text-white">${Number(c.min_order_amount).toFixed(2)}</span>
                  </div>
                )}
                {c.expires_at && (
                  <div className="flex justify-between">
                    <span>Expires</span>
                    <span className={`font-bold ${new Date(c.expires_at) < new Date() ? "text-rose-400" : "text-white"}`}>
                      {new Date(c.expires_at).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {c.usage_count !== undefined && (
                  <div className="flex justify-between">
                    <span>Times Used</span>
                    <span className="font-bold text-white">{c.usage_count || 0}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-1 border-t border-white/5">
                <button
                  onClick={() => openEdit(c)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-[#6C4DFF]/15 text-white/60 hover:text-[#6C4DFF] text-xs font-bold transition-colors"
                >
                  <FiEdit3 size={12} /> Edit
                </button>
                <button
                  disabled={deletingId === c.id}
                  onClick={() => handleDelete(c.id)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold transition-colors"
                >
                  <FiTrash2 size={12} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md bg-[#141424] border border-white/10 rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Promotions Engine</span>
                  <h3 className="text-lg font-extrabold text-white">{editingCoupon ? "Edit Coupon" : "Create Coupon"}</h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 transition-colors">
                  <FiX size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {/* Code */}
                <div className="space-y-1">
                  <label className="font-bold uppercase tracking-wider text-white/60">Coupon Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. LUXORA50"
                    value={form.code}
                    onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-white font-mono font-black outline-none"
                  />
                </div>

                {/* Type + Value */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold uppercase tracking-wider text-white/60">Discount Type</label>
                    <select
                      value={form.discount_type}
                      onChange={e => setForm(f => ({ ...f, discount_type: e.target.value }))}
                      className="w-full px-3 py-3 rounded-xl bg-[#11111E] border border-white/10 focus:border-[#6C4DFF] text-white outline-none"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed ($)</option>
                      <option value="free_shipping">Free Shipping</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold uppercase tracking-wider text-white/60">
                      {form.discount_type === "percentage" ? "Percentage %" : "Amount $"}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder={form.discount_type === "percentage" ? "10" : "50.00"}
                      value={form.discount_value}
                      onChange={e => setForm(f => ({ ...f, discount_value: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-white outline-none"
                    />
                  </div>
                </div>

                {/* Min Order + Usage Limit */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold uppercase tracking-wider text-white/60">Min Order ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="100.00"
                      value={form.min_order_amount}
                      onChange={e => setForm(f => ({ ...f, min_order_amount: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold uppercase tracking-wider text-white/60">Usage Limit</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="∞ unlimited"
                      value={form.usage_limit}
                      onChange={e => setForm(f => ({ ...f, usage_limit: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-white outline-none"
                    />
                  </div>
                </div>

                {/* Expiry + Status */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold uppercase tracking-wider text-white/60">Expiry Date</label>
                    <input
                      type="date"
                      value={form.expires_at}
                      onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold uppercase tracking-wider text-white/60">Status</label>
                    <select
                      value={form.status}
                      onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                      className="w-full px-3 py-3 rounded-xl bg-[#11111E] border border-white/10 focus:border-[#6C4DFF] text-white outline-none"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 text-xs font-bold transition-colors">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {saving ? "Saving..." : editingCoupon ? "Update Coupon" : "Create Coupon"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
