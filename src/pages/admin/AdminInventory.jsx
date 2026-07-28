import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  FiBox, FiSearch, FiRefreshCw, FiAlertTriangle,
  FiCheckCircle, FiMinus, FiPlus, FiSave, FiChevronLeft, FiChevronRight
} from "react-icons/fi";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";

const PAGE_SIZE = 20;

export default function AdminInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [editStock, setEditStock] = useState({});
  const [savingId, setSavingId] = useState(null);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.fetchInventory();
      setItems(data);
    } catch {
      toast.error("Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadInventory(); }, [loadInventory]);

  const stockStatus = (stock) => {
    const n = Number(stock);
    if (n <= 0) return { label: "Out of Stock", color: "bg-rose-500/15 text-rose-400 border-rose-500/30" };
    if (n < 5) return { label: "Critical", color: "bg-rose-500/15 text-rose-400 border-rose-500/30" };
    if (n < 15) return { label: "Low Stock", color: "bg-amber-500/15 text-amber-400 border-amber-500/30" };
    return { label: "Healthy", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" };
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditStock(prev => ({ ...prev, [item.id]: item.stock }));
  };

  const saveStock = async (item) => {
    const newStock = Number(editStock[item.id] ?? item.stock);
    if (isNaN(newStock) || newStock < 0) {
      toast.error("Invalid stock value");
      return;
    }
    setSavingId(item.id);
    try {
      await adminService.updateStock(item.id, { stock: newStock });
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, stock: newStock } : i));
      setEditingId(null);
      toast.success(`Stock updated → ${newStock} units`);
    } catch {
      toast.error("Failed to update stock");
    } finally {
      setSavingId(null);
    }
  };

  const adjust = (id, delta) => {
    setEditStock(prev => ({ ...prev, [id]: Math.max(0, (prev[id] ?? 0) + delta) }));
  };

  const filtered = items.filter(i => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (i.name || "").toLowerCase().includes(q) ||
      (i.sku || "").toLowerCase().includes(q) ||
      (i.category_name || "").toLowerCase().includes(q);
    const s = stockStatus(i.stock).label;
    const matchFilter =
      filterStatus === "all" ||
      (filterStatus === "low" && (s === "Low Stock" || s === "Critical")) ||
      (filterStatus === "out" && s === "Out of Stock") ||
      (filterStatus === "healthy" && s === "Healthy");
    return matchSearch && matchFilter;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const lowCount = items.filter(i => Number(i.stock) < 15).length;
  const outCount = items.filter(i => Number(i.stock) <= 0).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Warehouse Telemetry</span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Stock & Warehouse Inventory</h1>
          <p className="text-xs text-white/50 mt-1">
            {loading ? "Loading..." : `${items.length} products tracked`}
          </p>
        </div>
        <button onClick={loadInventory} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/10 transition-colors">
          <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Products", value: items.length, icon: FiBox, color: "from-[#6C4DFF] to-[#A855F7]" },
          { label: "Healthy Stock", value: items.filter(i => Number(i.stock) >= 15).length, icon: FiCheckCircle, color: "from-emerald-500 to-teal-500" },
          { label: "Low Stock", value: lowCount, icon: FiAlertTriangle, color: "from-amber-500 to-orange-500" },
          { label: "Out of Stock", value: outCount, icon: FiAlertTriangle, color: "from-rose-500 to-red-500" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="p-4 rounded-2xl bg-[#141424]/90 border border-white/10 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white shadow-md`}>
                <Icon size={18} />
              </div>
              <div>
                <div className="text-xl font-black text-white">{s.value}</div>
                <div className="text-[10px] text-white/40 font-bold uppercase">{s.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-[#141424]/80 border border-white/10 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative w-full sm:w-80">
          <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search by name, SKU, or category..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-xs text-white placeholder-white/40 outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          {[
            { val: "all", label: "All" },
            { val: "healthy", label: "Healthy" },
            { val: "low", label: "Low Stock" },
            { val: "out", label: "Out of Stock" },
          ].map(f => (
            <button
              key={f.val}
              onClick={() => { setFilterStatus(f.val); setPage(1); }}
              className={`px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider transition-all ${
                filterStatus === f.val
                  ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
              }`}
            >{f.label}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#11111E] text-white/40 font-extrabold uppercase tracking-wider">
                <th className="py-4 px-4">Product</th>
                <th className="py-4 px-4">SKU</th>
                <th className="py-4 px-4">Category</th>
                <th className="py-4 px-4">Price</th>
                <th className="py-4 px-4">Stock</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="py-4 px-4">
                        <div className="h-3 bg-white/5 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-12 text-white/40">No items found.</td></tr>
              ) : paged.map(item => {
                const status = stockStatus(item.stock);
                const isEditing = editingId === item.id;
                const currentStock = isEditing ? (editStock[item.id] ?? item.stock) : item.stock;
                return (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img src={item.image} alt={item.name} className="w-9 h-9 rounded-xl object-cover bg-white/5 border border-white/10" />
                        <span className="font-bold text-white">{item.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#6C4DFF] font-bold">{item.sku || "—"}</td>
                    <td className="py-3.5 px-4 text-white/60">{item.category_name || "—"}</td>
                    <td className="py-3.5 px-4 font-black text-white">${Number(item.price).toFixed(2)}</td>
                    <td className="py-3.5 px-4">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => adjust(item.id, -1)} className="p-1 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"><FiMinus size={11} /></button>
                          <input
                            type="number"
                            min="0"
                            value={currentStock}
                            onChange={e => setEditStock(prev => ({ ...prev, [item.id]: Number(e.target.value) }))}
                            className="w-14 text-center py-1 rounded-lg bg-white/10 border border-[#6C4DFF] text-white font-black outline-none text-xs"
                          />
                          <button onClick={() => adjust(item.id, 1)} className="p-1 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"><FiPlus size={11} /></button>
                        </div>
                      ) : (
                        <span className="font-black text-white">{item.stock} units</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isEditing ? (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => saveStock(item)}
                            disabled={savingId === item.id}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 font-bold transition-colors"
                          >
                            <FiSave size={12} /> {savingId === item.id ? "..." : "Save"}
                          </button>
                          <button onClick={() => setEditingId(null)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 transition-colors text-xs font-bold">
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startEdit(item)}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-[#6C4DFF]/15 text-white/60 hover:text-[#6C4DFF] text-xs font-bold transition-colors opacity-0 group-hover:opacity-100"
                        >
                          Edit Stock
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
            <span className="text-xs text-white/40">Page {page} of {totalPages}</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 disabled:opacity-30 transition-colors"><FiChevronLeft size={14} /></button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 disabled:opacity-30 transition-colors"><FiChevronRight size={14} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
