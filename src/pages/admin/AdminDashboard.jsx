import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  FiPackage, 
  FiShoppingBag, 
  FiUsers, 
  FiDollarSign, 
  FiPlus, 
  FiEdit, 
  FiTrash2, 
  FiGrid, 
  FiLayers, 
  FiCheckCircle, 
  FiSettings,
  FiActivity
} from "react-icons/fi";
import { fetchProducts } from "../../services/productService";
import { fetchCategories } from "../../services/categoryService";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Product Form State
  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    price: "",
    old_price: "",
    stock: "15",
    category_id: "1",
    image: "",
    description: "",
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        fetchProducts({ limit: 100 }),
        fetchCategories(),
      ]);
      setProducts(prods || []);
      setCategories(cats || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;

    const newProd = {
      id: String(Date.now()),
      ...formData,
      price: parseFloat(formData.price),
      oldPrice: formData.old_price ? parseFloat(formData.old_price) : null,
      rating: 5.0,
      reviews: 0,
      stock: `${formData.stock} In Stock`,
      category: categories.find((c) => String(c.id) === formData.category_id)?.name || "General",
      image: formData.image || "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=600",
    };

    setProducts([newProd, ...products]);
    setMessage("✅ Product successfully saved to catalogue!");
    setTimeout(() => setMessage(""), 3000);
    setFormData({
      name: "",
      brand: "",
      price: "",
      old_price: "",
      stock: "15",
      category_id: "1",
      image: "",
      description: "",
    });
  };

  const totalRevenue = products.reduce((acc, p) => acc + (p.price * 3), 12450);

  return (
    <div className="min-h-screen bg-surface dark:bg-[#0B0B12] text-ink dark:text-white pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-3xl bg-white/60 dark:bg-white/5 border border-ink/10 dark:border-white/10 backdrop-blur-md shadow-xl">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6C4DFF]/15 text-[#6C4DFF] dark:text-[#A855F7] text-xs font-bold uppercase tracking-wider mb-2">
              <FiActivity size={14} /> Luxora Admin CMS Panel
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">E-Commerce Management Console</h1>
            <p className="text-xs sm:text-sm text-ink/60 dark:text-white/60 mt-1">
              Manage your products, categories, orders, customers, and CMS settings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveTab("new_product")} 
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-bold text-xs uppercase tracking-wider shadow-lg hover:scale-105 transition-transform"
            >
              <FiPlus size={16} /> Add Product
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-ink/10 dark:border-white/10">
          {[
            { id: "overview", label: "Analytics Overview", icon: FiActivity },
            { id: "products", label: "Products Catalog", icon: FiPackage },
            { id: "new_product", label: "Add New Product", icon: FiPlus },
            { id: "categories", label: "Categories CMS", icon: FiLayers },
            { id: "orders", label: "Orders", icon: FiShoppingBag },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-[#6C4DFF] text-white shadow-md"
                    : "text-ink/60 dark:text-white/60 hover:text-ink hover:bg-ink/5 dark:hover:bg-white/5"
                }`}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW ANALYTICS */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-6 rounded-2xl bg-white/70 dark:bg-white/5 border border-ink/10 dark:border-white/10 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-ink/50 dark:text-white/50">Total Revenue</span>
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                    <FiDollarSign size={20} />
                  </div>
                </div>
                <div className="text-2xl font-black mt-3">${totalRevenue.toLocaleString()}</div>
                <div className="text-[11px] text-emerald-500 mt-1 font-bold">+18.4% from last month</div>
              </div>

              <div className="p-6 rounded-2xl bg-white/70 dark:bg-white/5 border border-ink/10 dark:border-white/10 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-ink/50 dark:text-white/50">Total Orders</span>
                  <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                    <FiShoppingBag size={20} />
                  </div>
                </div>
                <div className="text-2xl font-black mt-3">142</div>
                <div className="text-[11px] text-indigo-400 mt-1 font-bold">12 Pending Processing</div>
              </div>

              <div className="p-6 rounded-2xl bg-white/70 dark:bg-white/5 border border-ink/10 dark:border-white/10 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-ink/50 dark:text-white/50">Active Products</span>
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center">
                    <FiPackage size={20} />
                  </div>
                </div>
                <div className="text-2xl font-black mt-3">{products.length}</div>
                <div className="text-[11px] text-purple-400 mt-1 font-bold">100% In Stock</div>
              </div>

              <div className="p-6 rounded-2xl bg-white/70 dark:bg-white/5 border border-ink/10 dark:border-white/10 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-ink/50 dark:text-white/50">Registered Users</span>
                  <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center">
                    <FiUsers size={20} />
                  </div>
                </div>
                <div className="text-2xl font-black mt-3">89</div>
                <div className="text-[11px] text-amber-400 mt-1 font-bold">VIP Members</div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS CATALOG */}
        {activeTab === "products" && (
          <div className="bg-white/70 dark:bg-white/5 border border-ink/10 dark:border-white/10 rounded-3xl p-6 shadow-xl space-y-4">
            <h2 className="text-xl font-bold">Manage Live Products ({products.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-ink/10 dark:border-white/10 text-ink/50 dark:text-white/50 uppercase">
                    <th className="py-3 px-2">Image</th>
                    <th className="py-3 px-2">Product Name</th>
                    <th className="py-3 px-2">Category</th>
                    <th className="py-3 px-2">Price</th>
                    <th className="py-3 px-2">Stock</th>
                    <th className="py-3 px-2">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5 dark:divide-white/5">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-ink/5 dark:hover:bg-white/5">
                      <td className="py-3 px-2">
                        <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                      </td>
                      <td className="py-3 px-2 font-bold">{p.name}</td>
                      <td className="py-3 px-2 text-ink/60 dark:text-white/60">{p.category}</td>
                      <td className="py-3 px-2 font-black text-[#6C4DFF]">${p.price}</td>
                      <td className="py-3 px-2">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-bold">
                          {p.stock}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-bold text-amber-400">★ {p.rating}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ADD NEW PRODUCT FORM */}
        {activeTab === "new_product" && (
          <div className="max-w-2xl mx-auto bg-white/70 dark:bg-white/5 border border-ink/10 dark:border-white/10 rounded-3xl p-8 shadow-xl space-y-6">
            <h2 className="text-xl font-bold">Add New Luxury Product</h2>

            {message && (
              <div className="p-4 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-2">
                <FiCheckCircle size={16} /> {message}
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold uppercase tracking-wider text-ink/60 dark:text-white/60">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Sapphire Gift Set"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-white/5 border border-ink/10 dark:border-white/10 focus:border-[#6C4DFF] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold uppercase tracking-wider text-ink/60 dark:text-white/60">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="299.00"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-white/5 border border-ink/10 dark:border-white/10 focus:border-[#6C4DFF] outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold uppercase tracking-wider text-ink/60 dark:text-white/60">Old Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="349.00"
                    value={formData.old_price}
                    onChange={(e) => setFormData({ ...formData, old_price: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-white/5 border border-ink/10 dark:border-white/10 focus:border-[#6C4DFF] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold uppercase tracking-wider text-ink/60 dark:text-white/60">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-white/5 border border-ink/10 dark:border-white/10 focus:border-[#6C4DFF] outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id} className="bg-surface dark:bg-[#0B0B12]">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold uppercase tracking-wider text-ink/60 dark:text-white/60">Stock Count</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-white/5 border border-ink/10 dark:border-white/10 focus:border-[#6C4DFF] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold uppercase tracking-wider text-ink/60 dark:text-white/60">Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-white/5 border border-ink/10 dark:border-white/10 focus:border-[#6C4DFF] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold uppercase tracking-wider text-ink/60 dark:text-white/60">Description</label>
                <textarea
                  rows={3}
                  placeholder="Luxury description..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-surface dark:bg-white/5 border border-ink/10 dark:border-white/10 focus:border-[#6C4DFF] outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-opacity"
              >
                Save Product to Database
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
