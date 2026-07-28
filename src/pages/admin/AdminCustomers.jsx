import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUsers, FiSearch, FiRefreshCw, FiMail, FiShoppingBag,
  FiDollarSign, FiSlash, FiCheck, FiChevronLeft, FiChevronRight, FiX
} from "react-icons/fi";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";

const PAGE_SIZE = 12;

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [viewCustomer, setViewCustomer] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.fetchAllCustomers();
      setCustomers(data);
    } catch {
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCustomers(); }, [loadCustomers]);

  const handleToggleBan = async (customer) => {
    const newStatus = customer.status === "banned" ? "active" : "banned";
    setTogglingId(customer.id);
    try {
      await adminService.updateCustomerStatus(customer.id, { status: newStatus });
      setCustomers(prev => prev.map(c => c.id === customer.id ? { ...c, status: newStatus } : c));
      if (viewCustomer?.id === customer.id) setViewCustomer(prev => ({ ...prev, status: newStatus }));
      toast.success(`Customer ${newStatus === "banned" ? "banned" : "unbanned"}`);
    } catch {
      toast.error("Failed to update customer");
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = customers.filter(c => {
    const q = search.toLowerCase();
    return !q ||
      (c.name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const tierLabel = (spent) => {
    const n = Number(spent || 0);
    if (n >= 5000) return { label: "Platinum VIP", color: "from-cyan-500 to-blue-500" };
    if (n >= 2000) return { label: "Gold VIP", color: "from-[#FFD166] to-amber-500" };
    if (n >= 500)  return { label: "Silver VIP", color: "from-slate-400 to-slate-500" };
    return { label: "Member", color: "from-[#6C4DFF] to-[#A855F7]" };
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">VIP Directory</span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Customer Profiles</h1>
          <p className="text-xs text-white/50 mt-1">
            {loading ? "Loading..." : `${filtered.length} customer${filtered.length !== 1 ? "s" : ""} registered`}
          </p>
        </div>
        <button onClick={loadCustomers} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/10 transition-colors">
          <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Search */}
      <div className="p-4 rounded-2xl bg-[#141424]/80 border border-white/10">
        <div className="relative w-full sm:w-80">
          <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-xs text-white placeholder-white/40 outline-none"
          />
        </div>
      </div>

      {/* Customer Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="p-6 rounded-3xl bg-[#141424]/90 border border-white/10 space-y-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/10" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 bg-white/10 rounded w-3/4" />
                  <div className="h-2 bg-white/5 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : paged.length === 0 ? (
        <div className="text-center py-16 text-white/40">No customers found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paged.map(c => {
            const tier = tierLabel(c.total_spent);
            const isBanned = c.status === "banned";
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-6 rounded-3xl bg-[#141424]/90 border shadow-xl space-y-4 transition-colors ${
                  isBanned ? "border-rose-500/20 bg-rose-500/5" : "border-white/10"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tier.color} flex items-center justify-center text-white font-black text-sm shadow-lg`}>
                    {(c.name || "?")[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-extrabold text-white text-sm truncate">{c.name || "Unknown"}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r ${tier.color} text-white`}>
                        {tier.label}
                      </span>
                      {isBanned && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                          Banned
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs border-t border-white/5 pt-3 text-white/70">
                  <div className="flex items-center gap-2">
                    <FiMail size={11} className="text-white/30 shrink-0" />
                    <span className="truncate">{c.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5"><FiShoppingBag size={11} className="text-white/30" /> Orders</span>
                    <span className="font-bold text-white">{c.orders_count || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5"><FiDollarSign size={11} className="text-white/30" /> Total Spent</span>
                    <span className="font-black text-[#6C4DFF]">${Number(c.total_spent || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Member Since</span>
                    <span className="text-white/60">{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => setViewCustomer(c)}
                    className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-xs font-bold transition-colors"
                  >
                    View Profile
                  </button>
                  <button
                    disabled={togglingId === c.id}
                    onClick={() => handleToggleBan(c)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                      isBanned
                        ? "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400"
                        : "bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                    }`}
                  >
                    {togglingId === c.id ? "..." : isBanned ? <FiCheck size={13} /> : <FiSlash size={13} />}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-2">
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

      {/* View Profile Modal */}
      <AnimatePresence>
        {viewCustomer && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setViewCustomer(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md bg-[#141424] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Customer Profile</span>
                <button onClick={() => setViewCustomer(null)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 transition-colors">
                  <FiX size={16} />
                </button>
              </div>
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${tierLabel(viewCustomer.total_spent).color} flex items-center justify-center text-white font-black text-xl shadow-lg`}>
                  {(viewCustomer.name || "?")[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">{viewCustomer.name}</h3>
                  <p className="text-xs text-white/50">{viewCustomer.email}</p>
                  {viewCustomer.phone && <p className="text-xs text-white/40">{viewCustomer.phone}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { label: "Total Orders", value: viewCustomer.orders_count || 0 },
                  { label: "Total Spent", value: `$${Number(viewCustomer.total_spent || 0).toFixed(2)}` },
                  { label: "Status", value: viewCustomer.status || "active" },
                  { label: "Member Since", value: new Date(viewCustomer.created_at).toLocaleDateString() },
                ].map(row => (
                  <div key={row.label} className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="text-white/40 text-[10px] uppercase tracking-wider">{row.label}</div>
                    <div className="font-extrabold text-white mt-1">{row.value}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => handleToggleBan(viewCustomer)}
                className={`w-full py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-colors ${
                  viewCustomer.status === "banned"
                    ? "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30"
                    : "bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30"
                }`}
              >
                {viewCustomer.status === "banned" ? "✓ Unban Customer" : "⚠ Ban Customer"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
