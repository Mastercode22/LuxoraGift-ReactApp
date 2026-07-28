import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPackage,
  FiSearch,
  FiPlus,
  FiEdit3,
  FiTrash2,
  FiCopy,
  FiFilter,
  FiStar,
  FiTrendingUp,
  FiZap,
  FiCheckCircle,
} from "react-icons/fi";
import { fetchProducts } from "../../services/productService";
import { adminService } from "../../services/adminService";
import { fetchCategories } from "../../services/categoryService";
import AddProductSlideOver from "./AddProductSlideOver";

/* ── Section toggle pill ────────────────────────────────────────── */
const SECTIONS = [
  {
    key: "is_best_seller",
    label: "Trending",
    icon: <FiTrendingUp size={11} />,
    on: "bg-violet-500/20 text-violet-300 border-violet-500/40",
    off: "bg-white/5 text-white/30 border-white/10",
  },
  {
    key: "is_featured",
    label: "Flash Sale",
    icon: <FiZap size={11} />,
    on: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    off: "bg-white/5 text-white/30 border-white/10",
  },
  {
    key: "is_new_arrival",
    label: "New Arrival",
    icon: <FiCheckCircle size={11} />,
    on: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    off: "bg-white/5 text-white/30 border-white/10",
  },
];

function SectionToggle({ product, sectionKey, label, icon, onClass, offClass, onToggle, saving }) {
  const active = !!product[sectionKey];
  return (
    <button
      onClick={() => onToggle(product, sectionKey, !active)}
      disabled={saving}
      title={active ? `Remove from ${label}` : `Add to ${label}`}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold transition-all duration-200 hover:scale-105 active:scale-95 ${
        active ? onClass : offClass
      } ${saving ? "opacity-50 cursor-wait" : "cursor-pointer"}`}
    >
      {icon}
      {label}
      {active && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse ml-0.5" />}
    </button>
  );
}

/* ── Main page ──────────────────────────────────────────────────── */
export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  // Track which product+field is currently saving: { [id_key]: true }
  const [saving, setSaving] = useState({});
  // Feedback toast
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener("luxora_products_updated", handleUpdate);
    return () => window.removeEventListener("luxora_products_updated", handleUpdate);
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [prods, cats] = await Promise.all([
      fetchProducts({ limit: 200 }),
      fetchCategories(),
    ]);
    setProducts(prods || []);
    setCategories(cats || []);
    setLoading(false);
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.brand?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" ||
      (p.category || p.category_name || "").toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  /* ── Section assignment toggle ─────────────────────────────── */
  const handleSectionToggle = async (product, sectionKey, newValue) => {
    const saveKey = `${product.id}_${sectionKey}`;
    setSaving((s) => ({ ...s, [saveKey]: true }));

    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, [sectionKey]: newValue ? 1 : 0 } : p))
    );

    try {
      await adminService.updateProduct(product.id, { [sectionKey]: newValue ? 1 : 0 });

      const sectionLabel = SECTIONS.find((s) => s.key === sectionKey)?.label || sectionKey;
      showToast(
        newValue
          ? `✅ "${product.name}" added to ${sectionLabel}`
          : `❌ "${product.name}" removed from ${sectionLabel}`
      );
      window.dispatchEvent(new Event("luxora_products_updated"));
    } catch (e) {
      // Revert on error
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, [sectionKey]: newValue ? 0 : 1 } : p))
      );
      showToast(`⚠️ Failed to update "${product.name}"`);
    } finally {
      setSaving((s) => {
        const n = { ...s };
        delete n[saveKey];
        return n;
      });
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleDeleteProduct = async (id) => {
    try {
      await adminService.deleteProduct(id);
      setProducts(products.filter((p) => p.id !== id));
      window.dispatchEvent(new Event("luxora_products_updated"));
    } catch (e) {
      console.error("Failed to delete product", e);
    }
  };

  const handleDuplicateProduct = async (product) => {
    const dup = { ...product, name: `${product.name} (Copy)` };
    delete dup.id;
    try {
      await adminService.createProduct(dup);
      loadData();
    } catch (e) {
      console.error("Failed to duplicate product", e);
    }
  };

  const openAddModal = () => { setEditingProduct(null); setIsSlideOverOpen(true); };
  const openEditModal = (product) => { setEditingProduct(product); setIsSlideOverOpen(true); };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] px-6 py-3 rounded-2xl bg-[#1a1a2e] border border-white/15 text-white text-sm font-semibold shadow-2xl backdrop-blur-md"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">
            Catalog CMS Engine
          </span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Products Management</h1>
          <p className="text-xs text-white/50 mt-1">
            Toggle section badges directly in the table — changes go live instantly.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#6C4DFF]/30 hover:scale-105 transition-transform"
        >
          <FiPlus size={16} /> Add Product
        </button>
      </div>

      {/* Section legend */}
      <div className="flex flex-wrap gap-3 px-2">
        <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest self-center">Assign to section →</span>
        {SECTIONS.map((s) => (
          <span key={s.key} className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[10px] font-bold ${s.on}`}>
            {s.icon} {s.label}
          </span>
        ))}
      </div>

      {/* Filter & Search */}
      <div className="p-4 rounded-2xl bg-[#141424]/80 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search by title, brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-xs text-white placeholder-white/40 outline-none"
          />
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <FiFilter size={15} className="text-white/40" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 rounded-xl bg-[#141424] border border-white/10 text-xs font-bold text-white outline-none focus:border-[#6C4DFF]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#11111E] text-white/40 font-extrabold uppercase tracking-wider">
                <th className="py-4 px-4">Product</th>
                <th className="py-4 px-4">Category</th>
                <th className="py-4 px-4">Price</th>
                <th className="py-4 px-4">Stock</th>
                <th className="py-4 px-4">Rating</th>
                <th className="py-4 px-4">
                  <div className="flex items-center gap-1.5">
                    <FiPackage size={12} />
                    Section Assignment
                  </div>
                </th>
                <th className="py-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="py-4 px-4">
                        <div className="h-4 bg-white/5 rounded-lg" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-white/40 text-sm">
                    No products found.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors group">
                    {/* Product image + name */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-11 h-11 rounded-xl object-cover border border-white/10 shadow-md shrink-0"
                        />
                        <div>
                          <span className="font-extrabold text-white text-xs block leading-tight">{p.name}</span>
                          <span className="text-[10px] text-white/40">{p.brand || "Luxora"}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-white/70 font-semibold">
                      {p.category || p.category_name || "—"}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-black text-[#6C4DFF]">${p.price}</span>
                      {p.oldPrice && (
                        <span className="block text-[10px] text-white/30 line-through">${p.oldPrice}</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full font-bold border text-[10px] ${
                        p.stock > 10
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          : p.stock > 0
                          ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                          : "bg-red-500/15 text-red-400 border-red-500/30"
                      }`}>
                        {p.stock} in stock
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-amber-400">
                      <div className="flex items-center gap-1">
                        <FiStar size={12} fill="currentColor" />
                        {p.rating || "5.0"}
                      </div>
                    </td>

                    {/* ── Section Assignment Toggles ── */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {SECTIONS.map((s) => (
                          <SectionToggle
                            key={s.key}
                            product={p}
                            sectionKey={s.key}
                            label={s.label}
                            icon={s.icon}
                            onClass={s.on}
                            offClass={s.off}
                            onToggle={handleSectionToggle}
                            saving={!!saving[`${p.id}_${s.key}`]}
                          />
                        ))}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditModal(p)}
                          title="Edit"
                          className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors"
                        >
                          <FiEdit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDuplicateProduct(p)}
                          title="Duplicate"
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                        >
                          <FiCopy size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          title="Delete"
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddProductSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => { setIsSlideOverOpen(false); setEditingProduct(null); }}
        onSave={() => loadData()}
        categories={categories}
        initialData={editingProduct}
      />
    </div>
  );
}
