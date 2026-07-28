import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiShoppingBag, FiSearch, FiEye, FiRefreshCw,
  FiChevronLeft, FiChevronRight, FiX, FiPackage,
  FiMapPin, FiUser, FiDollarSign, FiCalendar, FiCheck
} from "react-icons/fi";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";

const STATUS_OPTIONS = ["pending", "processing", "shipped", "delivered", "cancelled"];

const STATUS_STYLES = {
  pending:    "bg-amber-500/15 text-amber-400 border-amber-500/30",
  processing: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  shipped:    "bg-purple-500/15 text-purple-400 border-purple-500/30",
  delivered:  "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  cancelled:  "bg-rose-500/15 text-rose-400 border-rose-500/30",
};

const PAGE_SIZE = 15;

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [viewOrder, setViewOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.fetchAllOrders();
      setOrders(data);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    try {
      await adminService.updateOrderStatus(id, { status });
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
      if (viewOrder?.id === id) setViewOrder(prev => ({ ...prev, status }));
      toast.success(`Order status → ${status}`);
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (o.order_number || "").toLowerCase().includes(q) ||
      (o.customer_name || "").toLowerCase().includes(q) ||
      (o.customer_email || "").toLowerCase().includes(q);
    const matchStatus = filterStatus === "all" || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const shippingAddress = (order) => {
    try { return JSON.parse(order.shipping_address_json || "{}"); } catch { return {}; }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Order Management & Invoicing</span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Customer Orders</h1>
          <p className="text-xs text-white/50 mt-1">
            {loading ? "Loading..." : `${filtered.length} order${filtered.length !== 1 ? "s" : ""} found`}
          </p>
        </div>
        <button onClick={loadOrders} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/10 transition-colors">
          <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-[#141424]/80 border border-white/10 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative w-full sm:w-80">
          <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search by order ID or customer..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-xs text-white placeholder-white/40 outline-none"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {["all", ...STATUS_OPTIONS].map(s => (
            <button
              key={s}
              onClick={() => { setFilterStatus(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider transition-all ${
                filterStatus === s
                  ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
              }`}
            >{s === "all" ? "All" : s}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#11111E] text-white/40 font-extrabold uppercase tracking-wider">
                <th className="py-4 px-4">Order #</th>
                <th className="py-4 px-4">Customer</th>
                <th className="py-4 px-4">Date</th>
                <th className="py-4 px-4">Items</th>
                <th className="py-4 px-4">Total</th>
                <th className="py-4 px-4">Payment</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((__, j) => (
                      <td key={j} className="py-4 px-4">
                        <div className="h-3 bg-white/5 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-12 text-white/40">No orders found.</td></tr>
              ) : paged.map(o => (
                <tr key={o.id} className="hover:bg-white/5 transition-colors group">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#6C4DFF]">{o.order_number}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-white block">{o.customer_name || `Guest`}</span>
                    <span className="text-[10px] text-white/40">{o.customer_email}</span>
                  </td>
                  <td className="py-3.5 px-4 text-white/60">{new Date(o.created_at).toLocaleDateString()}</td>
                  <td className="py-3.5 px-4 font-bold text-white">{o.items_count || 0}</td>
                  <td className="py-3.5 px-4 font-black text-white">${Number(o.total_amount).toFixed(2)}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      o.payment_status === "paid"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-amber-500/10 text-amber-400"
                    }`}>{o.payment_status || "pending"}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={o.status || "pending"}
                      disabled={updatingId === o.id}
                      onChange={e => handleStatusChange(o.id, e.target.value)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border cursor-pointer outline-none bg-transparent ${STATUS_STYLES[o.status] || STATUS_STYLES.pending}`}
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s} className="bg-[#141424] text-white">{s}</option>)}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setViewOrder(o)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-[#6C4DFF]/20 text-white/60 hover:text-[#6C4DFF] transition-colors"
                      title="View Details"
                    >
                      <FiEye size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
            <span className="text-xs text-white/40">Page {page} of {totalPages}</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 disabled:opacity-30 transition-colors">
                <FiChevronLeft size={14} />
              </button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 disabled:opacity-30 transition-colors">
                <FiChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {viewOrder && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setViewOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-lg bg-[#141424] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Order Detail</span>
                  <h3 className="text-lg font-extrabold text-white">{viewOrder.order_number}</h3>
                </div>
                <button onClick={() => setViewOrder(null)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 transition-colors">
                  <FiX size={16} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <div className="text-white/40 flex items-center gap-1.5"><FiUser size={11} /> Customer</div>
                  <div className="font-bold text-white">{viewOrder.customer_name || "Guest"}</div>
                  <div className="text-white/50">{viewOrder.customer_email}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-white/40 flex items-center gap-1.5"><FiCalendar size={11} /> Date</div>
                  <div className="font-bold text-white">{new Date(viewOrder.created_at).toLocaleString()}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-white/40 flex items-center gap-1.5"><FiDollarSign size={11} /> Total</div>
                  <div className="font-black text-[#6C4DFF] text-sm">${Number(viewOrder.total_amount).toFixed(2)}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-white/40">Status</div>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${STATUS_STYLES[viewOrder.status] || STATUS_STYLES.pending}`}>
                    {viewOrder.status}
                  </span>
                </div>
              </div>

              {(() => {
                const addr = shippingAddress(viewOrder);
                return addr.fullName ? (
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs space-y-1">
                    <div className="text-white/40 flex items-center gap-1.5 font-bold uppercase tracking-wider"><FiMapPin size={11} /> Shipping Address</div>
                    <div className="text-white font-bold">{addr.fullName}</div>
                    <div className="text-white/60">{addr.address}</div>
                    <div className="text-white/60">{addr.city}, {addr.state} {addr.zip}</div>
                    <div className="text-white/60">{addr.country}</div>
                  </div>
                ) : null;
              })()}

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/40 flex items-center gap-1.5">
                  <FiPackage size={11} /> Update Status
                </div>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(viewOrder.id, s)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all ${
                        viewOrder.status === s
                          ? STATUS_STYLES[s]
                          : "bg-white/5 text-white/50 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      {s === viewOrder.status && <FiCheck size={10} className="inline mr-1" />}{s}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
