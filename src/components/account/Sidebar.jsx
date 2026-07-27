import { NavLink, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  User, 
  ShoppingBag, 
  Heart, 
  MapPin, 
  CreditCard, 
  Bell, 
  ShieldCheck, 
  Star, 
  History, 
  Gift, 
  LogOut, 
  SlidersHorizontal, 
  ShoppingCart,
  Crown
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useNotifications } from "../../context/NotificationContext";

const NAV_ITEMS = [
  { label: "Dashboard", path: "/account", icon: LayoutDashboard, exact: true },
  { label: "My Profile", path: "/account/profile", icon: User },
  { label: "Orders", path: "/account/orders", icon: ShoppingBag },
  { label: "Wishlist", path: "/account/wishlist", icon: Heart, badge: "wishlist" },
  { label: "Cart", path: "/account/cart", icon: ShoppingCart, badge: "cart" },
  { label: "Addresses", path: "/account/addresses", icon: MapPin },
  { label: "Payment Methods", path: "/account/payments", icon: CreditCard },
  { label: "Notifications", path: "/account/notifications", icon: Bell, badge: "notifications" },
  { label: "Security", path: "/account/security", icon: ShieldCheck },
  { label: "Reviews", path: "/account/reviews", icon: Star },
  { label: "Recently Viewed", path: "/account/recent", icon: History },
  { label: "Coupons & Rewards", path: "/account/rewards", icon: Gift },
  { label: "Preferences", path: "/account/preferences", icon: SlidersHorizontal }
];

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const { count: cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();

  let unreadCount = 0;
  try {
    const notifs = useNotifications();
    unreadCount = notifs?.unreadCount || 0;
  } catch (e) {
    // fallback if not in provider context
  }

  const getBadgeValue = (type) => {
    if (type === "cart") return cartCount;
    if (type === "wishlist") return wishlistCount;
    if (type === "notifications") return unreadCount;
    return 0;
  };

  return (
    <div className="flex flex-col h-full neumorphic-card rounded-[32px] p-5 border border-line dark:border-white/10 relative overflow-hidden">
      {/* Glow highlight inside sidebar */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#6C4DFF]/15 rounded-full blur-2xl pointer-events-none" />

      {/* User summary snippet */}
      <div className="flex items-center gap-3.5 mb-6 pb-6 border-b border-line dark:border-white/10 relative z-10">
        <div className="relative shrink-0">
          <img 
            src={user?.profile?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop"} 
            alt="Avatar" 
            className="w-13 h-13 rounded-full object-cover ring-2 ring-[#6C4DFF]/50 shadow-md" 
          />
          <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-[#FFD166] to-[#A855F7] p-1 rounded-full text-black shadow-sm">
            <Crown size={12} className="stroke-[3]" />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-ink dark:text-white font-semibold text-base truncate">{user?.profile?.fullName || "Valued Customer"}</p>
          <p className="text-[#6C4DFF] dark:text-[#FFD166] text-xs font-bold tracking-wide flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6C4DFF] dark:bg-[#FFD166] animate-pulse" />
            {user?.rewards?.level || "Gold Member"}
          </p>
        </div>
      </div>

      <nav className="flex flex-col gap-1.5 flex-1 overflow-y-auto pr-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const badgeVal = item.badge ? getBadgeValue(item.badge) : 0;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all duration-300 font-medium text-sm group relative overflow-hidden ${
                  isActive
                    ? "text-white bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] shadow-[0_8px_24px_rgba(108,77,255,0.4)]"
                    : "text-ink/70 dark:text-white/70 hover:text-ink dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={19}
                    className={`transition-all duration-300 ${
                      isActive 
                        ? "text-white scale-110" 
                        : "text-ink/50 dark:text-white/60 group-hover:text-[#6C4DFF] dark:group-hover:text-[#A855F7] group-hover:scale-110"
                    }`}
                  />
                  <span className="relative z-10 flex-1">{item.label}</span>
                  {badgeVal > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        isActive
                          ? "bg-white text-[#6C4DFF]"
                          : "bg-[#6C4DFF]/20 text-[#6C4DFF] dark:text-[#A855F7]"
                      }`}
                    >
                      {badgeVal}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-6 pt-4 border-t border-line dark:border-white/10">
        <button
          className="flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-red-500 hover:text-red-600 hover:bg-red-500/10 transition-all duration-300 font-medium text-sm text-left group"
          onClick={() => {
            logout();
            navigate("/");
            if (onNavigate) onNavigate();
          }}
        >
          <LogOut size={19} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}