import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiDollarSign,
  FiShoppingBag,
  FiPackage,
  FiUsers,
  FiTrendingUp,
  FiArrowUpRight,
  FiArrowDownRight,
  FiRefreshCw,
  FiEye,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle
} from "react-icons/fi";
import { adminService } from "../../services/adminService";

export default function AdminDashboardHome() {
  const [analytics, setAnalytics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      adminService.fetchAnalytics(),
      adminService.fetchRecentOrders()
    ]).then(([analyticsData, ordersData]) => {
      if (isMounted) {
        setAnalytics(analyticsData);
        setRecentOrders(ordersData);
        setLoading(false);
      }
    });
    return () => { isMounted = false; };
  }, []);

  const STATS = analytics ? [
    { title: "Total Revenue", value: `$${Number(analytics.revenue || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}`, change: "All Time", positive: true, icon: FiDollarSign, color: "from-[#6C4DFF] to-[#A855F7]" },
    { title: "Today's Revenue", value: `$${Number(analytics.todayRevenue || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}`, change: "Today", positive: true, icon: FiTrendingUp, color: "from-emerald-500 to-teal-500" },
    { title: "Total Orders", value: `${analytics.ordersCount || 0}`, change: "Total", positive: true, icon: FiShoppingBag, color: "from-indigo-500 to-blue-500" },
    { title: "Active Customers", value: `${analytics.customersCount || 0}`, change: "Registered", positive: true, icon: FiUsers, color: "from-amber-500 to-orange-500" },
    { title: "Catalog Products", value: `${analytics.productsCount || 0}`, change: "Active", positive: true, icon: FiPackage, color: "from-purple-500 to-pink-500" },
    { title: "Low Stock Alert", value: `${analytics.lowStockCount || 0} Items`, change: "Requires Restock", positive: false, icon: FiAlertTriangle, color: "from-rose-500 to-red-500" },
  ] : [];

  const RECENT_ORDERS = recentOrders.map(o => ({
    id: `ORD-${o.id}`,
    customer: o.customer_name || `User #${o.user_id}`,
    date: new Date(o.created_at).toLocaleString(),
    total: `$${Number(o.total_amount).toFixed(2)}`,
    items: `${JSON.parse(o.items || '[]').length} items`,
    status: o.status || 'Processing',
    statusColor: o.status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : o.status === 'Shipped' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : o.status === 'Pending' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
  }));

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-[#141424] via-[#11111E] to-[#0F0F1A] border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF] block mb-1">
            Enterprise Command Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome back, Luxora Administrator
          </h1>
          <p className="text-xs text-white/60 mt-1">
            Real-time analytics, order telemetry, and multi-tier store management.
          </p>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="relative z-10 flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/10 transition-colors"
        >
          <FiRefreshCw size={14} /> Refresh Live Feed
        </button>

        {/* Ambient Glow */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-[#6C4DFF]/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* ── 1. KPI STAT CARDS GRID ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {STATS.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              className="p-5 rounded-2xl bg-[#141424]/90 border border-white/10 shadow-xl flex flex-col justify-between space-y-3 relative group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-white/50">
                  {stat.title}
                </span>
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${stat.color} flex items-center justify-center text-white shadow-md`}>
                  <Icon size={18} />
                </div>
              </div>

              <div>
                <div className="text-xl font-black text-white">{stat.value}</div>
                <div className={`text-[10px] font-extrabold flex items-center gap-1 mt-1 ${
                  stat.positive ? "text-emerald-400" : "text-rose-400"
                }`}>
                  {stat.positive ? <FiArrowUpRight size={12} /> : <FiArrowDownRight size={12} />}
                  <span>{stat.change}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── 2. INTERACTIVE REVENUE & CONVERSION CHARTS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Analytics Chart (SVG Area Graph) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="text-base font-bold text-white">Revenue & Orders Telemetry</h3>
              <p className="text-xs text-white/50">Monthly store performance timeline</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#6C4DFF]/20 text-[#6C4DFF]">
              2026 Q3 Live
            </span>
          </div>

          {/* SVG Area Chart */}
          <div className="h-56 w-full pt-4">
            <svg viewBox="0 0 500 150" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6C4DFF" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#6C4DFF" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="500" y2="30" stroke="rgba(255,255,255,0.05)" strokeDasharray="4" />
              <line x1="0" y1="75" x2="500" y2="75" stroke="rgba(255,255,255,0.05)" strokeDasharray="4" />
              <line x1="0" y1="120" x2="500" y2="120" stroke="rgba(255,255,255,0.05)" strokeDasharray="4" />

              {/* Area Path */}
              <path
                d="M0,130 Q70,90 140,110 T280,40 T420,60 T500,20 L500,150 L0,150 Z"
                fill="url(#chartGrad)"
              />
              {/* Line Path */}
              <path
                d="M0,130 Q70,90 140,110 T280,40 T420,60 T500,20"
                fill="none"
                stroke="#6C4DFF"
                strokeWidth="3.5"
              />
              {/* Highlight Points */}
              <circle cx="280" cy="40" r="5" fill="#FFD166" stroke="#0B0B12" strokeWidth="2" />
              <circle cx="500" cy="20" r="5" fill="#6C4DFF" stroke="#0B0B12" strokeWidth="2" />
            </svg>
          </div>

          <div className="flex items-center justify-between text-[11px] text-white/40 pt-2 font-bold uppercase">
            <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span>
          </div>
        </div>

        {/* Category Breakdown Progress */}
        <div className="p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white">Category Sales Mix</h3>
          <p className="text-xs text-white/50">Revenue share per category</p>

          <div className="space-y-4 pt-2">
            {[
              { cat: "Electronics & Tech", pct: 42, color: "bg-[#6C4DFF]" },
              { cat: "Fashion & Leather", pct: 28, color: "bg-[#A855F7]" },
              { cat: "Beauty & Fragrance", pct: 18, color: "bg-emerald-400" },
              { cat: "Jewelry & Watches", pct: 12, color: "bg-[#FFD166]" },
            ].map((c, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{c.cat}</span>
                  <span className="text-white/60">{c.pct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                  <div className={`h-full rounded-full ${c.color}`} style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 3. RECENT LIVE ORDERS TABLE ── */}
      <div className="p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h3 className="text-base font-bold text-white">Recent Customer Orders</h3>
            <p className="text-xs text-white/50">Real-time order processing pipeline</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-white/40 uppercase tracking-wider">
                <th className="py-3 px-3">Order ID</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Purchased Items</th>
                <th className="py-3 px-3">Total Amount</th>
                <th className="py-3 px-3">Time</th>
                <th className="py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {RECENT_ORDERS.map((o) => (
                <tr key={o.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-[#6C4DFF]">{o.id}</td>
                  <td className="py-3 px-3 font-bold text-white">{o.customer}</td>
                  <td className="py-3 px-3 text-white/70">{o.items}</td>
                  <td className="py-3 px-3 font-black text-white">{o.total}</td>
                  <td className="py-3 px-3 text-white/50 text-[11px]">{o.date}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${o.statusColor}`}>
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
              {RECENT_ORDERS.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-white/50">No recent orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
