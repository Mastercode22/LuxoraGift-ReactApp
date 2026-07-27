import { useState, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useNotifications } from "../../context/NotificationContext";
import { authService } from "../../services/authService";
import confetti from "canvas-confetti";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Heart,
  ShoppingCart,
  Gift,
  Award,
  Bell,
  MapPin,
  History,
  CreditCard,
  ShieldCheck,
  Star,
  Settings,
  Sparkles,
  Headphones,
  RotateCcw,
  TrendingUp,
  ChevronRight,
  Plus,
  CheckCircle2,
  Package,
  Truck,
  FileText,
  Lock,
  Smartphone,
  Eye,
  X,
  DollarSign,
  Crown
} from "lucide-react";

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const { count: cartCount, addToCart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { unreadCount } = useNotifications();

  // State for interactive features
  const [analyticsFilter, setAnalyticsFilter] = useState("Monthly"); // Weekly, Monthly, Yearly
  const [activeMetric, setActiveMetric] = useState("Shopping"); // Shopping, Orders, Savings, Points
  const [dailyClaimed, setDailyClaimed] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  // 3D Tilt state for Card
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setRotateX(-y / 14);
    setRotateY(x / 14);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  // Dynamic greeting based on current hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Claim daily bonus points
  const handleClaimDailyReward = () => {
    if (dailyClaimed || !user) return;
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#6C4DFF", "#A855F7", "#FFD166", "#3B82F6"]
    });
    setDailyClaimed(true);

    const updatedUser = {
      ...user,
      rewards: {
        ...user.rewards,
        points: (user.rewards?.points || 0) + 100
      }
    };
    authService.updateUser(updatedUser);
    refreshUser();
  };

  // Shortcut Actions Data
  const quickActions = [
    { label: "Orders", path: "/account/orders", icon: ShoppingBag, gradient: "from-[#6C4DFF] to-[#A855F7]", badge: user?.orders?.length || 0 },
    { label: "Wishlist", path: "/account/wishlist", icon: Heart, gradient: "from-[#EC4899] to-[#F43F5E]", badge: wishlistCount },
    { label: "Cart", path: "/account/cart", icon: ShoppingCart, gradient: "from-[#3B82F6] to-[#06B6D4]", badge: cartCount },
    { label: "Coupons", path: "/account/rewards", icon: Gift, gradient: "from-[#10B981] to-[#059669]", badge: user?.rewards?.coupons?.length || 2 },
    { label: "Addresses", path: "/account/addresses", icon: MapPin, gradient: "from-[#F59E0B] to-[#D97706]" },
    { label: "Payments", path: "/account/payments", icon: CreditCard, gradient: "from-[#8B5CF6] to-[#6366F1]" },
    { label: "Reviews", path: "/account/reviews", icon: Star, gradient: "from-[#EAB308] to-[#CA8A04]" },
    { label: "Recently Viewed", path: "/account/recent", icon: History, gradient: "from-[#F97316] to-[#EA580C]" },
    { label: "Gift Cards", path: "/account/rewards", icon: Sparkles, gradient: "from-[#A855F7] to-[#D946EF]" },
    { label: "Support", path: "/help", icon: Headphones, gradient: "from-[#06B6D4] to-[#0284C7]" },
    { label: "Returns", path: "/account/orders", icon: RotateCcw, gradient: "from-[#EF4444] to-[#DC2626]" },
  ];

  // E-Commerce Statistics Data
  const statsList = [
    { label: "Total Orders", value: user?.orders?.length || 4, icon: ShoppingBag, color: "text-[#6C4DFF]", bg: "bg-[#6C4DFF]/15", path: "/account/orders" },
    { label: "Wishlist Items", value: wishlistCount || 6, icon: Heart, color: "text-[#EC4899]", bg: "bg-[#EC4899]/15", path: "/account/wishlist" },
    { label: "Reviews Given", value: user?.reviews?.length || 3, icon: Star, color: "text-[#EAB308]", bg: "bg-[#EAB308]/15", path: "/account/reviews" },
    { label: "Coupons Active", value: user?.rewards?.coupons?.length || 2, icon: Gift, color: "text-[#10B981]", bg: "bg-[#10B981]/15", path: "/account/rewards" },
    { label: "Reward Points", value: (user?.rewards?.points || 12540).toLocaleString(), icon: Award, color: "text-[#FFD166] dark:text-[#FFD166]", bg: "bg-[#FFD166]/15", path: "/account/rewards" },
    { label: "Items Bought", value: 18, icon: Package, color: "text-[#3B82F6]", bg: "bg-[#3B82F6]/15", path: "/account/orders" },
    { label: "Money Saved", value: "$340.00", icon: DollarSign, color: "text-[#A855F7]", bg: "bg-[#A855F7]/15", path: "/account/rewards" },
    { label: "Gift Card Bal.", value: "$120.00", icon: Sparkles, color: "text-[#F43F5E]", bg: "bg-[#F43F5E]/15", path: "/account/rewards" },
  ];

  // Spending analytics bar graph data mock
  const chartDataMap = {
    Weekly: [
      { day: "Mon", Shopping: 120, Orders: 2, Savings: 35, Points: 240 },
      { day: "Tue", Shopping: 340, Orders: 4, Savings: 60, Points: 680 },
      { day: "Wed", Shopping: 90, Orders: 1, Savings: 15, Points: 180 },
      { day: "Thu", Shopping: 520, Orders: 5, Savings: 110, Points: 1040 },
      { day: "Fri", Shopping: 280, Orders: 3, Savings: 45, Points: 560 },
      { day: "Sat", Shopping: 450, Orders: 4, Savings: 90, Points: 900 },
      { day: "Sun", Shopping: 610, Orders: 6, Savings: 130, Points: 1220 },
    ],
    Monthly: [
      { day: "Jan", Shopping: 840, Orders: 7, Savings: 160, Points: 1680 },
      { day: "Feb", Shopping: 1250, Orders: 10, Savings: 280, Points: 2500 },
      { day: "Mar", Shopping: 920, Orders: 8, Savings: 210, Points: 1840 },
      { day: "Apr", Shopping: 1680, Orders: 14, Savings: 390, Points: 3360 },
      { day: "May", Shopping: 1420, Orders: 11, Savings: 310, Points: 2840 },
      { day: "Jun", Shopping: 2100, Orders: 16, Savings: 490, Points: 4200 },
    ],
    Yearly: [
      { day: "2023", Shopping: 6400, Orders: 45, Savings: 1200, Points: 12800 },
      { day: "2024", Shopping: 9800, Orders: 68, Savings: 2100, Points: 19600 },
      { day: "2025", Shopping: 14200, Orders: 92, Savings: 3400, Points: 28400 },
      { day: "2026", Shopping: 18900, Orders: 115, Savings: 4500, Points: 37800 },
    ]
  };

  const currentChartData = chartDataMap[analyticsFilter];
  const maxVal = Math.max(...currentChartData.map(d => d[activeMetric]));

  // Sample Recent Orders if empty
  const ordersList = user?.orders?.length > 0 ? user.orders : [
    {
      id: "LX-984210",
      date: "Jul 24, 2026",
      itemsCount: 3,
      total: 289.99,
      status: "In Transit",
      image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=300&auto=format&fit=crop",
      productName: "Luxora Diamond Sparkle Gift Set",
      trackingNumber: "LXTRK-904128"
    },
    {
      id: "LX-883491",
      date: "Jul 18, 2026",
      itemsCount: 1,
      total: 145.00,
      status: "Delivered",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=300&auto=format&fit=crop",
      productName: "Velvet Elegance Watch & Cufflinks",
      trackingNumber: "LXTRK-784102"
    },
    {
      id: "LX-772910",
      date: "Jul 05, 2026",
      itemsCount: 2,
      total: 512.50,
      status: "Processing",
      image: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?q=80&w=300&auto=format&fit=crop",
      productName: "Royal Gold Luxury Perfume Set",
      trackingNumber: "LXTRK-664019"
    }
  ];

  // Wishlist preview items
  const wishlistItems = [
    { id: "w1", name: "Midnight Sapphire Pendant", price: 380.00, rating: 4.9, image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=300&auto=format&fit=crop" },
    { id: "w2", name: "Luxora Handcrafted Leather Journal", price: 95.00, rating: 5.0, image: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=300&auto=format&fit=crop" },
    { id: "w3", name: "Artisan Crystal Champagne Flutes", price: 210.00, rating: 4.8, image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=300&auto=format&fit=crop" }
  ];

  // Recently viewed preview items
  const recentlyViewed = [
    { id: "rv1", name: "Rose Gold Chronograph Watch", price: 420.00, image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=300&auto=format&fit=crop" },
    { id: "rv2", name: "Silk Satin Robe & Sleep Set", price: 165.00, image: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=300&auto=format&fit=crop" },
    { id: "rv3", name: "Golden Amber Scented Candle", price: 78.00, image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?q=80&w=300&auto=format&fit=crop" }
  ];

  return (
    <div className="space-y-10">

      {/* ── HEADER SECTION ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 neumorphic-card rounded-[36px] p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-[#6C4DFF]/20 to-[#FFD166]/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-gradient-to-r from-[#FFD166]/20 to-[#A855F7]/20 border border-[#FFD166]/40 text-[#D97706] dark:text-[#FFD166] flex items-center gap-1.5 shadow-sm">
              <Crown size={14} className="text-[#D97706] dark:text-[#FFD166]" />
              {user?.rewards?.level || "Gold VIP Member"}
            </span>
            <span className="text-ink/50 dark:text-white/40 text-xs">• Member since 2024</span>
          </div>

          <h1 className="font-serif italic text-3xl sm:text-4xl md:text-5xl text-ink dark:text-white tracking-wide">
            {getGreeting()},{" "}
            <span className="not-italic font-sans font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-[#1A1A1A] via-[#6C4DFF] to-[#A855F7] dark:from-white dark:via-white/90 dark:to-[#A855F7]">
              {user?.profile?.fullName?.split(" ")[0] || "Emmanuel"}
            </span> 👋
          </h1>
          <p className="text-ink/70 dark:text-white/60 text-sm sm:text-base max-w-xl">
            Welcome to your Luxora VIP Membership & E-Commerce Control Center. Manage your rewards, orders, and store credit balance seamlessly.
          </p>
        </div>

        {/* Floating Circle Header Shortcuts */}
        <div className="flex items-center gap-3 relative z-10 shrink-0">
          <button
            onClick={() => setNotifDrawerOpen(true)}
            className="relative w-12 h-12 rounded-full neumorphic-button flex items-center justify-center text-ink dark:text-white/90 hover:text-[#6C4DFF] transition-all group"
            title="Notifications"
          >
            <Bell size={20} className="group-hover:rotate-12 transition-transform" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-[#EF4444] to-[#EC4899] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <Link
            to="/account/wishlist"
            className="w-12 h-12 rounded-full neumorphic-button flex items-center justify-center text-ink dark:text-white/90 hover:text-[#EC4899] transition-all group relative"
            title="Wishlist Shortcut"
          >
            <Heart size={20} className="group-hover:scale-110 transition-transform" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#EC4899] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/account/preferences"
            className="w-12 h-12 rounded-full neumorphic-button flex items-center justify-center text-ink dark:text-white/90 hover:text-[#6C4DFF] transition-all group"
            title="Settings"
          >
            <Settings size={20} className="group-hover:rotate-90 transition-transform duration-500" />
          </Link>

          <Link
            to="/account/profile"
            className="relative w-12 h-12 rounded-full ring-2 ring-[#6C4DFF]/60 hover:ring-[#A855F7] transition-all overflow-hidden shrink-0 shadow-lg group"
            title="View Profile"
          >
            <img
              src={user?.profile?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop"}
              alt="Profile"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          </Link>
        </div>
      </div>

      {/* ── LUXORA PREMIUM VIP CARD SECTION ───────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* 3D VIP Card (Left - 7 cols) */}
        <div className="lg:col-span-7 perspective-1000">
          <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              rotateX,
              rotateY,
              transformStyle: "preserve-3d"
            }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="glass-vip-card rounded-[36px] p-7 sm:p-9 relative overflow-hidden cursor-pointer group"
          >
            {/* Ambient inner glow & glass reflection */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-[#FFD166]/20 via-[#A855F7]/30 to-transparent rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-gradient-to-tr from-[#6C4DFF]/40 to-transparent rounded-full blur-3xl pointer-events-none" />

            {/* Shimmer reflection sweep animation on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />

            {/* Card Header */}
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FFD166] to-[#A855F7] p-0.5 shadow-md">
                  <div className="w-full h-full bg-[#0F0F11] rounded-[14px] flex items-center justify-center">
                    <Sparkles size={20} className="text-[#FFD166]" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold tracking-wider text-ink dark:text-white">LUXORA <span className="text-[#6C4DFF] dark:text-[#FFD166] font-serif italic">PREMIUM</span></h3>
                  <p className="text-[11px] text-ink/60 dark:text-white/50 tracking-widest uppercase font-mono">Exclusive Membership</p>
                </div>
              </div>

              {/* Metallic Overlapping Card Chip circles */}
              <div className="flex items-center -space-x-3 opacity-90 group-hover:opacity-100 transition-opacity">
                <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FFD166] to-[#F59E0B] shadow-inner border border-white/20" />
                <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#EC4899] to-[#6C4DFF] opacity-80 backdrop-blur-sm border border-white/20" />
              </div>
            </div>

            {/* Card Number & Chip representation */}
            <div className="my-6 relative z-10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-11 h-8 rounded-lg bg-gradient-to-br from-[#E8C97A] via-[#C9A44A] to-[#8C6D27] p-1 shadow-md border border-white/30 flex flex-col justify-between">
                  <div className="w-full h-1 bg-black/30 rounded-full" />
                  <div className="w-1/2 h-1 bg-black/30 rounded-full" />
                </div>
                <span className="text-ink/50 dark:text-white/40 text-xs font-mono">CONTACTLESS</span>
              </div>
              <p className="text-ink dark:text-white/90 font-mono text-lg sm:text-xl tracking-[0.25em] font-semibold drop-shadow-md">
                LUX • 9842 • 4021
              </p>
            </div>

            {/* Card Balances & Rewards Grid */}
            <div className="grid grid-cols-3 gap-4 my-6 py-4 border-y border-line dark:border-white/10 relative z-10">
              <div>
                <p className="text-ink/60 dark:text-white/50 text-[11px] uppercase tracking-wider font-medium">Store Credit</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-ink dark:text-white tracking-tight mt-0.5">$120.00</p>
              </div>
              <div>
                <p className="text-ink/60 dark:text-white/50 text-[11px] uppercase tracking-wider font-medium">Reward Points</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#6C4DFF] dark:text-[#FFD166] tracking-tight mt-0.5">
                  {(user?.rewards?.points || 12540).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-ink/60 dark:text-white/50 text-[11px] uppercase tracking-wider font-medium">Current Tier</p>
                <p className="text-lg sm:text-xl font-bold text-[#A855F7] tracking-tight mt-1 flex items-center gap-1">
                  {user?.rewards?.level || "Gold VIP"}
                </p>
              </div>
            </div>

            {/* Card Footer: User & Expiry */}
            <div className="flex items-center justify-between relative z-10 pt-2">
              <div className="flex items-center gap-3">
                <img
                  src={user?.profile?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop"}
                  alt="User"
                  className="w-9 h-9 rounded-full object-cover border border-[#6C4DFF] dark:border-[#FFD166]"
                />
                <div>
                  <p className="text-ink dark:text-white text-sm font-semibold tracking-wide uppercase">{user?.profile?.fullName || "Emmanuel"}</p>
                  <p className="text-ink/60 dark:text-white/50 text-[10px] uppercase tracking-widest font-mono">STATUS: ACTIVE VIP</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-ink/50 dark:text-white/40 text-[10px] uppercase font-mono tracking-widest">MEMBER SINCE</p>
                <p className="text-ink dark:text-white font-mono text-sm font-bold">10 / 24</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Reward Daily Check-in & VIP Benefits (Right - 5 cols) */}
        <div className="lg:col-span-5 neumorphic-card rounded-[36px] p-7 border border-line dark:border-white/10 relative overflow-hidden flex flex-col justify-between h-full min-h-[300px]">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#6C4DFF]/15 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#6C4DFF] dark:text-[#FFD166] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={16} /> Daily VIP Bonus
              </span>
              <span className="text-xs text-ink/50 dark:text-white/50 font-mono">Reset in 14h 20m</span>
            </div>

            <h3 className="text-2xl font-bold text-ink dark:text-white mb-2">Claim Daily 100 Points</h3>
            <p className="text-ink/70 dark:text-white/60 text-sm leading-relaxed mb-6">
              Check in daily to build your streak and unlock exclusive Gold Member store credits, gift vouchers, and free express shipping.
            </p>

            {/* VIP Tier Progress bar */}
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-ink/70 dark:text-white/70">Tier Progress: Gold to Platinum</span>
                <span className="text-[#6C4DFF] dark:text-[#FFD166] font-bold">75% (2,460 pts left)</span>
              </div>
              <div className="w-full h-3 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden p-0.5 border border-line dark:border-white/10">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "75%" }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] rounded-full shadow-glow"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleClaimDailyReward}
            disabled={dailyClaimed}
            className={`w-full py-4 rounded-2xl font-bold text-sm tracking-wide uppercase transition-all duration-300 flex items-center justify-center gap-2.5 shadow-lg ${
              dailyClaimed
                ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 cursor-not-allowed"
                : "bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] text-white hover:opacity-95 hover:scale-[1.02] shadow-[0_10px_30px_rgba(108,77,255,0.4)]"
            }`}
          >
            {dailyClaimed ? (
              <>
                <CheckCircle2 size={18} /> Daily Bonus Claimed (+100 Pts)
              </>
            ) : (
              <>
                <Sparkles size={18} /> Claim Today's 100 Reward Points
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── QUICK ACTIONS GRID (Store Shortcuts) ────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif italic text-2xl sm:text-3xl text-ink dark:text-white">Quick Actions</h2>
          <span className="text-xs text-ink/50 dark:text-white/50 font-mono uppercase tracking-wider">Store Shortcuts</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {quickActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
              >
                <Link
                  to={action.path}
                  className="neumorphic-card p-5 rounded-[28px] flex flex-col items-center justify-center text-center group hover:border-[#6C4DFF]/50 transition-all duration-300 relative overflow-hidden h-32"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${action.gradient} flex items-center justify-center text-white shadow-md group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 mb-3`}
                  >
                    <Icon size={22} />
                  </div>
                  <span className="text-ink dark:text-white text-xs font-semibold tracking-wide group-hover:text-[#6C4DFF] dark:group-hover:text-[#FFD166] transition-colors">
                    {action.label}
                  </span>
                  {action.badge !== undefined && action.badge > 0 && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 text-[10px] font-extrabold bg-[#6C4DFF] text-white rounded-full shadow-sm">
                      {action.badge}
                    </span>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── E-COMMERCE STATISTICS CARDS ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
        {statsList.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.03 }}
            >
              <Link
                to={stat.path}
                className="neumorphic-card p-4 rounded-[24px] flex flex-col justify-between h-28 group hover:border-[#6C4DFF]/40 transition-all"
              >
                <div className={`w-8 h-8 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon size={16} />
                </div>
                <div>
                  <p className="text-ink dark:text-white font-extrabold text-lg sm:text-xl tracking-tight">{stat.value}</p>
                  <p className="text-ink/60 dark:text-white/50 text-[10px] font-medium truncate">{stat.label}</p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* ── SPENDING & E-COMMERCE ANALYTICS GRAPH ────────────────────────────── */}
      <div className="neumorphic-card rounded-[36px] p-6 sm:p-8 border border-line dark:border-white/10 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp size={20} className="text-[#6C4DFF]" />
              <h2 className="font-serif italic text-2xl sm:text-3xl text-ink dark:text-white">Shopping Analytics</h2>
            </div>
            <p className="text-ink/60 dark:text-white/60 text-xs sm:text-sm">Track your luxury purchases, savings, and earned reward points.</p>
          </div>

          {/* Metric Selector & Time Filters */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Metric Tabs */}
            <div className="bg-black/5 dark:bg-black/40 p-1 rounded-2xl flex items-center gap-1 border border-line dark:border-white/10 text-xs font-semibold">
              {["Shopping", "Orders", "Savings", "Points"].map((m) => (
                <button
                  key={m}
                  onClick={() => setActiveMetric(m)}
                  className={`px-3 py-1.5 rounded-xl transition-all ${
                    activeMetric === m
                      ? "bg-[#6C4DFF] text-white shadow-md"
                      : "text-ink/60 dark:text-white/60 hover:text-ink dark:hover:text-white"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Time Filter Tabs */}
            <div className="bg-black/5 dark:bg-black/40 p-1 rounded-2xl flex items-center gap-1 border border-line dark:border-white/10 text-xs font-semibold">
              {["Weekly", "Monthly", "Yearly"].map((f) => (
                <button
                  key={f}
                  onClick={() => setAnalyticsFilter(f)}
                  className={`px-3 py-1.5 rounded-xl transition-all ${
                    analyticsFilter === f
                      ? "bg-black/10 dark:bg-white/15 text-ink dark:text-white border border-line dark:border-white/20"
                      : "text-ink/50 dark:text-white/50 hover:text-ink dark:hover:text-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Animated Bar Chart Container */}
        <div className="h-64 flex items-end justify-between gap-3 sm:gap-6 pt-10 pb-4 px-2 sm:px-6 relative border-b border-line dark:border-white/10">
          {/* Horizontal Grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
            <div className="border-b border-ink/20 dark:border-white/30 w-full" />
            <div className="border-b border-ink/20 dark:border-white/30 w-full" />
            <div className="border-b border-ink/20 dark:border-white/30 w-full" />
            <div className="border-b border-ink/20 dark:border-white/30 w-full" />
          </div>

          {currentChartData.map((item, idx) => {
            const val = item[activeMetric];
            const heightPercent = maxVal > 0 ? (val / maxVal) * 100 : 10;
            return (
              <div key={item.day} className="flex-1 flex flex-col items-center h-full justify-end group relative z-10">
                {/* Tooltip on hover */}
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none bg-surface dark:bg-black/90 text-ink dark:text-white text-xs font-bold px-2.5 py-1 rounded-lg border border-line dark:border-white/20 shadow-lg whitespace-nowrap z-20">
                  {activeMetric === "Shopping" || activeMetric === "Savings" ? `$${val}` : val}
                </div>

                {/* Bar */}
                <motion.div
                  initial={{ height: "0%" }}
                  animate={{ height: `${heightPercent}%` }}
                  transition={{ duration: 0.8, delay: idx * 0.08, ease: "easeOut" }}
                  className="w-full max-w-[48px] bg-gradient-to-t from-[#6C4DFF] via-[#A855F7] to-[#FFD166] rounded-t-2xl shadow-[0_0_20px_rgba(108,77,255,0.4)] group-hover:brightness-125 transition-all cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>

                {/* X-axis Label */}
                <span className="text-ink/60 dark:text-white/60 text-xs font-mono font-medium mt-3">{item.day}</span>
              </div>
            );
          })}
        </div>

        {/* Analytics Footer Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-2">
          <div>
            <p className="text-ink/50 dark:text-white/40 text-xs uppercase tracking-wider">Total Shopping</p>
            <p className="text-ink dark:text-white text-xl font-bold mt-0.5">$7,210.00</p>
          </div>
          <div>
            <p className="text-ink/50 dark:text-white/40 text-xs uppercase tracking-wider">Completed Orders</p>
            <p className="text-ink dark:text-white text-xl font-bold mt-0.5">34 Orders</p>
          </div>
          <div>
            <p className="text-ink/50 dark:text-white/40 text-xs uppercase tracking-wider">Total VIP Savings</p>
            <p className="text-[#6C4DFF] dark:text-[#FFD166] text-xl font-bold mt-0.5">$1,140.00</p>
          </div>
          <div>
            <p className="text-ink/50 dark:text-white/40 text-xs uppercase tracking-wider">Points Earned</p>
            <p className="text-[#A855F7] text-xl font-bold mt-0.5">14,350 Pts</p>
          </div>
        </div>
      </div>

      {/* ── RECENT ORDERS SECTION ──────────────────────────────────────────────── */}
      <div className="neumorphic-card rounded-[36px] p-6 sm:p-8 border border-line dark:border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-serif italic text-2xl sm:text-3xl text-ink dark:text-white">Recent Orders</h2>
            <p className="text-ink/60 dark:text-white/50 text-xs sm:text-sm">Track shipment status and download official tax invoices.</p>
          </div>
          <Link to="/account/orders" className="text-xs font-bold text-[#6C4DFF] hover:text-[#A855F7] flex items-center gap-1 transition-colors">
            View All Orders <ChevronRight size={16} />
          </Link>
        </div>

        <div className="space-y-4">
          {ordersList.map((order, idx) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="bg-black/5 dark:bg-black/30 backdrop-blur-md border border-line dark:border-white/10 rounded-[24px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#6C4DFF]/40 transition-all group"
            >
              <div className="flex items-center gap-4">
                <img
                  src={order.image}
                  alt={order.productName}
                  className="w-16 h-16 rounded-2xl object-cover border border-line dark:border-white/10 group-hover:scale-105 transition-transform"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-ink dark:text-white font-bold text-base">{order.id}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                        order.status === "Delivered"
                          ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                          : order.status === "In Transit"
                          ? "bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30"
                          : "bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="text-ink/80 dark:text-white/80 text-sm font-medium line-clamp-1 mt-0.5">{order.productName}</p>
                  <p className="text-ink/50 dark:text-white/40 text-xs mt-1">{order.date} • {order.itemsCount} Item(s)</p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-line dark:border-white/10">
                <div className="text-left sm:text-right">
                  <p className="text-ink/50 dark:text-white/40 text-xs">Total Amount</p>
                  <p className="text-ink dark:text-white font-extrabold text-lg">${order.total.toFixed(2)}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setTrackingOrder(order)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#6C4DFF]/20 hover:bg-[#6C4DFF] text-[#6C4DFF] hover:text-white border border-[#6C4DFF]/30 transition-all flex items-center gap-1.5"
                  >
                    <Truck size={14} /> Track
                  </button>
                  <button className="p-2 rounded-xl text-ink/70 dark:text-white/70 hover:text-ink dark:hover:text-white bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-all" title="Download Invoice">
                    <FileText size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── WISHLIST & RECENTLY VIEWED SHOWCASE ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Wishlist Preview */}
        <div className="neumorphic-card rounded-[36px] p-6 sm:p-8 border border-line dark:border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif italic text-2xl text-ink dark:text-white">Wishlist Preview</h2>
            <Link to="/account/wishlist" className="text-xs text-[#EC4899] font-bold hover:underline">
              View All ({wishlistCount})
            </Link>
          </div>

          <div className="space-y-3.5">
            {wishlistItems.map((item) => (
              <div
                key={item.id}
                className="bg-black/5 dark:bg-black/30 border border-line dark:border-white/10 rounded-2xl p-3 flex items-center justify-between gap-3 hover:border-[#EC4899]/40 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover border border-line dark:border-white/10" />
                  <div>
                    <h4 className="text-ink dark:text-white text-sm font-semibold group-hover:text-[#EC4899] transition-colors">{item.name}</h4>
                    <p className="text-[#6C4DFF] dark:text-[#FFD166] text-xs font-bold mt-0.5">${item.price.toFixed(2)}</p>
                  </div>
                </div>

                <button
                  onClick={() => addToCart({ id: item.id, name: item.name, price: item.price, image: item.image })}
                  className="px-3 py-1.5 rounded-xl bg-[#6C4DFF]/20 hover:bg-[#6C4DFF] text-[#6C4DFF] hover:text-white text-xs font-bold transition-all shrink-0"
                >
                  + Add to Cart
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Recently Viewed */}
        <div className="neumorphic-card rounded-[36px] p-6 sm:p-8 border border-line dark:border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif italic text-2xl text-ink dark:text-white">Recently Viewed</h2>
            <Link to="/account/recent" className="text-xs text-[#A855F7] font-bold hover:underline">
              History
            </Link>
          </div>

          <div className="space-y-3.5">
            {recentlyViewed.map((item) => (
              <div
                key={item.id}
                className="bg-black/5 dark:bg-black/30 border border-line dark:border-white/10 rounded-2xl p-3 flex items-center justify-between gap-3 hover:border-[#A855F7]/40 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover border border-line dark:border-white/10" />
                  <div>
                    <h4 className="text-ink dark:text-white text-sm font-semibold group-hover:text-[#A855F7] transition-colors">{item.name}</h4>
                    <p className="text-ink/70 dark:text-white/70 text-xs font-bold mt-0.5">${item.price.toFixed(2)}</p>
                  </div>
                </div>

                <Link
                  to="/shop"
                  className="p-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/15 dark:hover:bg-white/15 text-ink/80 dark:text-white/80 transition-all shrink-0"
                  title="View Details"
                >
                  <Eye size={16} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── PAYMENT METHODS & SECURITY CONTROLS ─────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Payment Methods Preview */}
        <div className="neumorphic-card rounded-[36px] p-6 sm:p-8 border border-line dark:border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif italic text-2xl text-ink dark:text-white">Payment Methods</h2>
            <Link to="/account/payments" className="text-xs text-[#6C4DFF] font-bold hover:underline flex items-center gap-1">
              <Plus size={14} /> Add Card
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-[#6C4DFF]/15 via-[#A855F7]/20 to-[#2D1B69]/30 dark:from-[#1B1B25] dark:to-[#2D1B69] border border-line dark:border-white/20 rounded-2xl p-4 flex flex-col justify-between h-36 relative overflow-hidden shadow-lg">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-[#6C4DFF] dark:text-[#FFD166] uppercase tracking-wider">VISA PLATINUM</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">DEFAULT</span>
              </div>
              <p className="text-ink dark:text-white font-mono text-base tracking-widest font-semibold">•••• •••• •••• 8842</p>
              <div className="flex justify-between items-center text-xs text-ink/60 dark:text-white/60 font-mono">
                <span>EMMANUEL O.</span>
                <span>09/28</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#FAFAFA] to-[#F1F2F6] dark:from-[#1B1B25] dark:to-[#0F0F11] border border-line dark:border-white/10 rounded-2xl p-4 flex flex-col justify-between h-36 relative overflow-hidden shadow-lg">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-[#A855F7] uppercase tracking-wider">MASTERCARD VIP</span>
              </div>
              <p className="text-ink dark:text-white font-mono text-base tracking-widest font-semibold">•••• •••• •••• 4019</p>
              <div className="flex justify-between items-center text-xs text-ink/60 dark:text-white/60 font-mono">
                <span>EMMANUEL O.</span>
                <span>11/27</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Summary Cards */}
        <div className="neumorphic-card rounded-[36px] p-6 sm:p-8 border border-line dark:border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif italic text-2xl text-ink dark:text-white">Security Controls</h2>
            <Link to="/account/security" className="text-xs text-[#6C4DFF] font-bold hover:underline">
              Manage Security
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="bg-black/5 dark:bg-black/30 border border-line dark:border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Smartphone size={20} />
              </div>
              <div>
                <p className="text-ink dark:text-white text-xs font-bold">Biometrics</p>
                <p className="text-emerald-500 dark:text-emerald-400 text-[10px] font-semibold mt-0.5">Enabled</p>
              </div>
            </div>

            <div className="bg-black/5 dark:bg-black/30 border border-line dark:border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#6C4DFF]/15 text-[#6C4DFF] flex items-center justify-center shrink-0">
                <Lock size={20} />
              </div>
              <div>
                <p className="text-ink dark:text-white text-xs font-bold">2-Factor Auth</p>
                <p className="text-ink/60 dark:text-white/60 text-[10px] font-semibold mt-0.5">Active via SMS</p>
              </div>
            </div>

            <div className="bg-black/5 dark:bg-black/30 border border-line dark:border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFD166]/20 text-[#D97706] dark:text-[#FFD166] flex items-center justify-center shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-ink dark:text-white text-xs font-bold">Login Sessions</p>
                <p className="text-ink/60 dark:text-white/60 text-[10px] font-semibold mt-0.5">2 Devices Active</p>
              </div>
            </div>

            <div className="bg-black/5 dark:bg-black/30 border border-line dark:border-white/10 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#A855F7]/15 text-[#A855F7] flex items-center justify-center shrink-0">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-ink dark:text-white text-xs font-bold">Email Verified</p>
                <p className="text-emerald-500 dark:text-emerald-400 text-[10px] font-semibold mt-0.5">Verified</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── ORDER TRACKING TIMELINE MODAL ────────────────────────────────────── */}
      <AnimatePresence>
        {trackingOrder && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTrackingOrder(null)}
              className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md z-[10000]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg neumorphic-card p-6 sm:p-8 rounded-[36px] border border-line dark:border-white/20 z-[10001] shadow-2xl text-ink dark:text-white"
            >
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-line dark:border-white/10">
                <div>
                  <span className="text-xs font-bold text-[#6C4DFF] dark:text-[#FFD166] uppercase tracking-wider">Live Package Tracker</span>
                  <h3 className="text-xl font-bold text-ink dark:text-white mt-0.5">Order {trackingOrder.id}</h3>
                </div>
                <button
                  onClick={() => setTrackingOrder(null)}
                  className="p-2 rounded-full text-ink/60 dark:text-white/60 hover:text-ink dark:hover:text-white bg-black/5 dark:bg-white/5"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Steps timeline */}
              <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-[#6C4DFF] before:to-line dark:before:to-white/20 pl-2">
                <div className="flex items-start gap-4 relative z-10">
                  <div className="w-8 h-8 rounded-full bg-[#6C4DFF] text-white flex items-center justify-center font-bold text-xs shadow-glow shrink-0">
                    ✓
                  </div>
                  <div>
                    <p className="text-ink dark:text-white text-sm font-bold">Order Confirmed & Payment Verified</p>
                    <p className="text-ink/50 dark:text-white/50 text-xs">Jul 24, 2026 • 10:15 AM</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 relative z-10">
                  <div className="w-8 h-8 rounded-full bg-[#A855F7] text-white flex items-center justify-center font-bold text-xs shadow-glow shrink-0">
                    ✓
                  </div>
                  <div>
                    <p className="text-ink dark:text-white text-sm font-bold">Packed at Luxora Distribution Vault</p>
                    <p className="text-ink/50 dark:text-white/50 text-xs">Jul 24, 2026 • 02:40 PM</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 relative z-10">
                  <div className="w-8 h-8 rounded-full bg-[#FFD166] text-black flex items-center justify-center font-bold text-xs shadow-glow shrink-0 animate-pulse">
                    <Truck size={16} />
                  </div>
                  <div>
                    <p className="text-[#D97706] dark:text-[#FFD166] text-sm font-bold">In Transit with Express Courier</p>
                    <p className="text-ink/50 dark:text-white/50 text-xs">Tracking: {trackingOrder.trackingNumber || "LXTRK-90412"}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 relative z-10 opacity-50">
                  <div className="w-8 h-8 rounded-full bg-black/10 dark:bg-white/10 text-ink/50 dark:text-white/50 flex items-center justify-center font-bold text-xs shrink-0">
                    4
                  </div>
                  <div>
                    <p className="text-ink dark:text-white text-sm font-bold">Out for Premium Delivery</p>
                    <p className="text-ink/50 dark:text-white/50 text-xs">Estimated Tomorrow by 5:00 PM</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-line dark:border-white/10 flex justify-end">
                <button
                  onClick={() => setTrackingOrder(null)}
                  className="px-6 py-2.5 rounded-xl bg-[#6C4DFF] text-white font-bold text-xs tracking-wide uppercase hover:bg-[#6C4DFF]/90 transition-all"
                >
                  Close Tracker
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── NOTIFICATIONS DRAWER ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {notifDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNotifDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md z-[10000]"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-surface dark:bg-[#0F0F11] border-l border-line dark:border-white/10 z-[10001] p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-line dark:border-white/10">
                <div className="flex items-center gap-2">
                  <Bell size={20} className="text-[#6C4DFF] dark:text-[#FFD166]" />
                  <h3 className="font-serif italic text-2xl text-ink dark:text-white">Notifications</h3>
                </div>
                <button
                  onClick={() => setNotifDrawerOpen(false)}
                  className="p-2 rounded-full text-ink/60 dark:text-white/60 hover:text-ink dark:hover:text-white bg-black/5 dark:bg-white/5"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3.5">
                {[
                  { title: "Order LX-984210 Shipped", time: "10m ago", icon: Package, color: "text-[#6C4DFF]", bg: "bg-[#6C4DFF]/15" },
                  { title: "100 Reward Points Credited", time: "2h ago", icon: Sparkles, color: "text-[#D97706] dark:text-[#FFD166]", bg: "bg-[#FFD166]/15" },
                  { title: "Flash VIP Sale Starts Tonight", time: "5h ago", icon: Gift, color: "text-[#EC4899]", bg: "bg-[#EC4899]/15" },
                  { title: "Wishlist Item Price Drop", time: "1d ago", icon: Heart, color: "text-[#A855F7]", bg: "bg-[#A855F7]/15" }
                ].map((notif, i) => {
                  const Icon = notif.icon;
                  return (
                    <div key={i} className="neumorphic-card p-4 rounded-2xl flex items-start gap-3.5 border border-line dark:border-white/10">
                      <div className={`w-9 h-9 rounded-xl ${notif.bg} ${notif.color} flex items-center justify-center shrink-0`}>
                        <Icon size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-ink dark:text-white text-sm font-semibold">{notif.title}</p>
                        <p className="text-ink/50 dark:text-white/40 text-xs mt-0.5">{notif.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}