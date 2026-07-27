import { Outlet, NavLink, useLocation, Navigate } from "react-router-dom";
import Container from "../components/ui/Container";
import Sidebar from "../components/account/Sidebar";
import { useState } from "react";
import { 
  Menu, 
  X, 
  LayoutDashboard, 
  ShoppingBag, 
  Heart, 
  User, 
  Gift 
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F0F11]">
        <div className="w-12 h-12 border-4 border-[#6C4DFF] border-t-transparent rounded-full animate-spin shadow-glow"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth" replace />;
  }

  const mobileTabs = [
    { label: "Dashboard", path: "/account", icon: LayoutDashboard, exact: true },
    { label: "Orders", path: "/account/orders", icon: ShoppingBag },
    { label: "Wishlist", path: "/account/wishlist", icon: Heart },
    { label: "Rewards", path: "/account/rewards", icon: Gift },
    { label: "Profile", path: "/account/profile", icon: User },
  ];

  return (
    <div className="pt-[100px] pb-28 min-h-screen bg-gradient-to-b from-[#F8F9FA] via-[#F1F2F6] to-[#F8F9FA] dark:from-[#0F0F11] dark:via-[#1B1B25] dark:to-[#0F0F11] text-ink dark:text-white relative selection:bg-[#6C4DFF] selection:text-white transition-colors duration-500">
      {/* Background ambient glowing particles/orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-1/4 left-10 w-96 h-96 bg-[#2D1B69]/15 dark:bg-[#2D1B69]/30 rounded-full blur-[120px] animate-floatySlow" />
        <div className="absolute bottom-1/3 right-10 w-[30rem] h-[30rem] bg-[#6C4DFF]/10 dark:bg-[#6C4DFF]/15 rounded-full blur-[140px] animate-floaty" />
        <div className="absolute top-2/3 left-1/3 w-80 h-80 bg-[#A855F7]/10 rounded-full blur-[100px]" />
      </div>

      <Container className="relative z-10">
        {/* Mobile Header Bar */}
        <div className="lg:hidden flex items-center justify-between mb-6 neumorphic-card p-4 rounded-[28px]">
          <div className="flex items-center gap-3">
            <img
              src={user?.profile?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop"}
              alt="Avatar"
              className="w-10 h-10 rounded-full object-cover ring-2 ring-[#6C4DFF]"
            />
            <div>
              <p className="text-xs text-[#FFD166] dark:text-[#FFD166] font-extrabold tracking-wide">LUXORA VIP</p>
              <h1 className="font-semibold text-base text-ink dark:text-white">{user?.profile?.fullName || "My Account"}</h1>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="w-11 h-11 flex items-center justify-center rounded-full neumorphic-button text-ink dark:text-white hover:text-[#A855F7]"
          >
            <Menu size={20} />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 relative items-start">
          {/* Desktop Sticky Sidebar */}
          <div className="hidden lg:block w-72 shrink-0 sticky top-[120px]">
            <Sidebar />
          </div>

          {/* Mobile Sidebar Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 bg-black/60 dark:bg-black/85 backdrop-blur-md z-[99999] lg:hidden"
                />
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 220 }}
                  className="fixed inset-y-0 left-0 w-[300px] max-w-[85vw] bg-surface dark:bg-[#0F0F11] border-r border-line dark:border-white/10 z-[100000] lg:hidden overflow-y-auto pt-24 pb-12 px-6 shadow-2xl flex flex-col"
                >
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-line dark:border-white/10 shrink-0">
                    <div>
                      <span className="text-[10px] font-bold text-[#6C4DFF] dark:text-[#FFD166] uppercase tracking-wider">Navigation</span>
                      <h2 className="font-serif italic text-2xl text-ink dark:text-white">Menu</h2>
                    </div>
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-10 h-10 flex items-center justify-center rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow-lg border border-white/20 hover:scale-105 active:scale-95 transition-all shrink-0"
                      aria-label="Close menu"
                    >
                      <X size={22} className="stroke-[2.5]" />
                    </button>
                  </div>
                  <div className="flex-1">
                    <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Main Outlet Area */}
          <div className="flex-1 min-w-0 w-full">
            <Outlet />
          </div>
        </div>
      </Container>

      {/* Mobile E-Commerce VIP Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 z-[9000]">
        <div className="bg-surface/90 dark:bg-[#15151F]/90 backdrop-blur-xl border border-line dark:border-white/15 rounded-full p-2 shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex items-center justify-around">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.exact 
              ? location.pathname === tab.path
              : location.pathname.startsWith(tab.path);
            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                className={`relative flex flex-col items-center justify-center py-2 px-3.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? "text-white bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] shadow-lg shadow-[#6C4DFF]/40 scale-105"
                    : "text-ink/60 dark:text-white/60 hover:text-ink dark:hover:text-white"
                }`}
              >
                <Icon size={20} className={isActive ? "animate-bounce-short" : ""} />
                <span className="text-[10px] font-medium mt-0.5">{tab.label}</span>
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}
