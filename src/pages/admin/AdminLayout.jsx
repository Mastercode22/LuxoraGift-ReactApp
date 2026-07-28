import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation, Link, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiGrid,
  FiPackage,
  FiLayers,
  FiShoppingBag,
  FiUsers,
  FiStar,
  FiTag,
  FiBox,
  FiPieChart,
  FiFileText,
  FiBell,
  FiSettings,
  FiLogOut,
  FiSearch,
  FiPlus,
  FiChevronLeft,
  FiChevronRight,
  FiShield,
  FiActivity,
  FiCheckCircle,
  FiMoon,
  FiSun
} from "react-icons/fi";
import AddProductSlideOver from "./AddProductSlideOver";
import { fetchCategories } from "../../services/categoryService";
export default function AdminLayout() {
  const { user, isAuthenticated, loading } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchCategories().then((res) => setCategories(res || []));
  }, []);

  if (loading) return <div className="min-h-screen bg-[#0B0B12] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#6C4DFF] border-t-transparent rounded-full animate-spin"></div></div>;

  if (!isAuthenticated || user?.role !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }

  const MENU_ITEMS = [
    { id: "dashboard", label: "Dashboard", path: "/admin", icon: FiGrid },
    { id: "products", label: "Products Catalog", path: "/admin/products", icon: FiPackage, badge: "48" },
    { id: "categories", label: "Categories", path: "/admin/categories", icon: FiLayers },
    { id: "orders", label: "Orders", path: "/admin/orders", icon: FiShoppingBag, badge: "14" },
    { id: "customers", label: "Customers", path: "/admin/customers", icon: FiUsers },
    { id: "inventory", label: "Inventory", path: "/admin/inventory", icon: FiBox, badge: "Low" },
    { id: "reviews", label: "Reviews", path: "/admin/reviews", icon: FiStar },
    { id: "coupons", label: "Coupons", path: "/admin/coupons", icon: FiTag },
    { id: "cms", label: "CMS & Homepage", path: "/admin/cms", icon: FiFileText },
    { id: "settings", label: "Settings", path: "/admin/settings", icon: FiSettings },
  ];

  const NOTIFICATIONS = [
    { id: 1, title: "New Order #LUX-8921", time: "2 mins ago", desc: "Marcus Sterling ordered Apple Watch Ultra 2 ($799.00)" },
    { id: 2, title: "Low Stock Alert", time: "15 mins ago", desc: "Sony WH-1000XM5 stock dropped below threshold (5 remaining)" },
    { id: 3, title: "5-Star Review Received", time: "1 hour ago", desc: "Eleanor Vance left a review for Baccarat Rouge 540" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("luxora_token");
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-[#0B0B12] text-white flex overflow-hidden font-sans isolation-isolate">
      {/* ── 1. COLLAPSIBLE LEFT SIDEBAR ── */}
      <motion.aside
        animate={{ width: isSidebarCollapsed ? 80 : 260 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="h-screen sticky top-0 bg-[#0F0F1A]/90 border-r border-white/10 flex flex-col justify-between z-30 backdrop-blur-xl select-none"
      >
        <div>
          {/* Sidebar Brand Header */}
          <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
            {!isSidebarCollapsed && (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#6C4DFF] to-[#A855F7] flex items-center justify-center text-white font-black shadow-lg shadow-[#6C4DFF]/30">
                  LX
                </div>
                <div>
                  <span className="font-extrabold text-sm tracking-wider text-white block">LUXORA</span>
                  <span className="text-[9px] font-bold text-[#FFD166] uppercase tracking-widest block -mt-0.5">SaaS Admin Vault</span>
                </div>
              </div>
            )}

            {isSidebarCollapsed && (
              <div className="mx-auto w-9 h-9 rounded-xl bg-gradient-to-tr from-[#6C4DFF] to-[#A855F7] flex items-center justify-center text-white font-black text-xs shadow-lg">
                LX
              </div>
            )}

            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            >
              {isSidebarCollapsed ? <FiChevronRight size={16} /> : <FiChevronLeft size={16} />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)] scrollbar-none">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`relative flex items-center gap-3 px-3.5 py-3 rounded-xl font-bold text-xs transition-all group ${
                    isActive
                      ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow-lg shadow-[#6C4DFF]/30"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon size={18} className={`shrink-0 ${isActive ? "text-white" : "group-hover:text-[#6C4DFF]"}`} />
                  
                  {!isSidebarCollapsed && (
                    <span className="truncate tracking-wide">{item.label}</span>
                  )}

                  {!isSidebarCollapsed && item.badge && (
                    <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-black ${
                      isActive ? "bg-white/20 text-white" : "bg-[#6C4DFF]/20 text-[#6C4DFF]"
                    }`}>
                      {item.badge}
                    </span>
                  )}

                  {/* Active Gradient Indicator Bar */}
                  {isActive && (
                    <motion.div
                      layoutId="activeSideBar"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#FFD166] rounded-r-full"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Profile & Logout */}
        <div className="p-3 border-t border-white/10 bg-[#0B0B14]">
          <div className={`flex items-center justify-between p-2 rounded-xl bg-white/5 ${isSidebarCollapsed ? "justify-center" : ""}`}>
            {!isSidebarCollapsed && (
              <div className="flex items-center gap-2.5 truncate">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6C4DFF] to-purple-600 border border-white/30 flex items-center justify-center font-bold text-xs text-white">
                  AD
                </div>
                <div className="truncate">
                  <span className="text-xs font-bold text-white block truncate">Luxora Concierge</span>
                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                    <FiShield size={10} /> Super Admin
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 rounded-lg text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <FiLogOut size={16} />
            </button>
          </div>
        </div>
      </motion.aside>

      {/* ── 2. MAIN ADMIN VIEWPORT & TOP HEADER BAR ── */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Navigation Header */}
        <header className="h-16 px-6 bg-[#0F0F1A]/80 border-b border-white/10 flex items-center justify-between z-20 backdrop-blur-md">
          {/* Global Search Input */}
          <div className="flex items-center gap-4 flex-1 max-w-md">
            <div className="relative w-full">
              <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder="Global search products, orders, SKU, customers..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-xs text-white placeholder-white/40 outline-none transition-all focus:bg-white/10"
              />
            </div>

            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Live Store
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            {/* Quick Create "+ Add Product" Button */}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#6C4DFF]/30 hover:scale-105 transition-transform"
            >
              <FiPlus size={15} /> Add Product
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              >
                <FiBell size={18} />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FFD166] animate-ping" />
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-80 bg-[#141424] border border-white/10 rounded-2xl p-4 shadow-2xl z-50 space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-extrabold tracking-wider uppercase text-white">Live System Alerts</span>
                      <span className="text-[10px] text-[#6C4DFF] font-bold">3 Unread</span>
                    </div>

                    <div className="space-y-2">
                      {NOTIFICATIONS.map((n) => (
                        <div key={n.id} className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-xs">
                          <div className="flex items-center justify-between font-bold text-white">
                            <span>{n.title}</span>
                            <span className="text-[10px] text-white/40">{n.time}</span>
                          </div>
                          <p className="text-[11px] text-white/60 mt-1 leading-snug">{n.desc}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Dynamic Route Viewport */}
        <main className="flex-1 overflow-y-auto bg-[#0B0B12] p-6 scrollbar-thin scrollbar-thumb-white/10">
          <Outlet />
        </main>
      </div>

      {/* Multi-Step Add Product SlideOver Drawer */}
      <AddProductSlideOver
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={() => {}}
        categories={categories}
      />
    </div>
  );
}
