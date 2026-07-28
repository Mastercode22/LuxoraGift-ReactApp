import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Container from "../ui/Container";
import { FiZap, FiArrowRight, FiClock, FiX, FiShoppingCart } from "react-icons/fi";
import { Sparkles, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useHomeData } from "../../context/HomeContext";
import { useCart } from "../../context/CartContext";

const ease = [0.22, 1, 0.36, 1];
const PARTICLES = Array.from({ length: 18 });

/* ─── Countdown hook ─────────────────────────────────────────────────────── */
function useCountdown(expiresAt) {
  const target = useMemo(() => {
    if (!expiresAt) return Date.now() + 48 * 3600000;
    // Handle "YYYY-MM-DD HH:MM:SS" from MySQL (no TZ) → treat as local time
    const parsed = new Date(expiresAt.replace(" ", "T"));
    const ms = parsed.getTime();
    // If already expired or invalid → default to 48 h from now
    if (isNaN(ms) || ms <= Date.now()) return Date.now() + 48 * 3600000;
    return ms;
  }, [expiresAt]);

  const [remaining, setRemaining] = useState(() => Math.max(target - Date.now(), 0));

  useEffect(() => {
    setRemaining(Math.max(target - Date.now(), 0));
    const id = setInterval(() => setRemaining(Math.max(target - Date.now(), 0)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const s = Math.floor(remaining / 1000);
  return {
    days: String(Math.floor(s / 86400)).padStart(2, "0"),
    hrs:  String(Math.floor((s % 86400) / 3600)).padStart(2, "0"),
    mins: String(Math.floor((s % 3600) / 60)).padStart(2, "0"),
    secs: String(s % 60).padStart(2, "0"),
    progress: 78,
  };
}

/* ─── TimeUnit display box ───────────────────────────────────────────────── */
function TimeUnit({ value, label }) {
  return (
    <div className="flex flex-col items-center justify-center relative bg-black/5 dark:bg-black/40 border border-line dark:border-white/15 backdrop-blur-md rounded-2xl p-2.5 sm:p-3.5 shadow-inner min-w-[64px] sm:min-w-[76px]">
      <motion.span
        key={value}
        initial={{ y: -8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.24, ease }}
        className="text-xl sm:text-2xl font-extrabold text-ink dark:text-white tracking-tight"
      >
        {value}
      </motion.span>
      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-ink/50 dark:text-white/50 mt-1">
        {label}
      </span>
    </div>
  );
}

/* ─── Quick-view modal ───────────────────────────────────────────────────── */
function ProductQuickView({ product, onClose }) {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(100 - (product.price / product.oldPrice) * 100)
      : null;

  const mainImage = product.image || (product.gallery && product.gallery[0]);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[999] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

        <motion.div
          className="relative z-10 w-full max-w-3xl bg-white dark:bg-[#0F0F18] rounded-[28px] shadow-2xl overflow-hidden border border-line dark:border-white/10 grid grid-cols-1 sm:grid-cols-2"
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          transition={{ duration: 0.4, ease }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Image */}
          <div className="relative aspect-square bg-black/5 dark:bg-black/40">
            <img
              src={mainImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {discount && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-red-500 text-white text-xs font-extrabold uppercase tracking-wider">
                -{discount}%
              </span>
            )}
          </div>

          {/* Details */}
          <div className="p-6 sm:p-8 flex flex-col gap-4 justify-between">
            <div>
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 flex items-center justify-center transition-all"
              >
                <FiX size={16} />
              </button>

              <p className="text-xs font-bold uppercase tracking-widest text-primary mb-1">
                {product.category_name || "Product"}
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-ink dark:text-white leading-snug mb-3">
                {product.name}
              </h3>

              {/* Rating */}
              {product.rating && (
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < Math.round(product.rating) ? "text-amber-400 fill-amber-400" : "text-gray-300"}
                    />
                  ))}
                  <span className="text-xs text-ink/50 dark:text-white/50 ml-1">
                    ({product.reviews_count || 0} reviews)
                  </span>
                </div>
              )}

              <p className="text-sm text-ink/60 dark:text-white/60 leading-relaxed line-clamp-4">
                {product.description || "Premium quality product."}
              </p>
            </div>

            <div className="space-y-4">
              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-ink dark:text-white">
                  ${Number(product.price).toFixed(2)}
                </span>
                {product.oldPrice && (
                  <span className="text-base text-ink/40 dark:text-white/40 line-through">
                    ${Number(product.oldPrice).toFixed(2)}
                  </span>
                )}
              </div>

              {/* Buttons */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleAdd}
                  className={`w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-300 ${
                    added
                      ? "bg-emerald-500 text-white"
                      : "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white hover:opacity-90 hover:scale-[1.02] shadow-lg"
                  }`}
                >
                  <FiShoppingCart size={16} />
                  {added ? "Added to Cart!" : "Add to Cart"}
                </button>
                <button
                  onClick={() => { onClose(); navigate(`/product/${product.id}`); }}
                  className="w-full py-3 rounded-2xl font-semibold text-sm border border-line dark:border-white/15 text-ink dark:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                >
                  View Full Details
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─── Main Banner component ──────────────────────────────────────────────── */
export default function Banner() {
  const { banner } = useHomeData();
  const { days, hrs, mins, secs, progress } = useCountdown(banner?.expires_at);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  if (banner && banner.is_active === 0) return null;

  const currentBanner = banner || {
    title: "Big Deals Limited Time",
    subtitle:
      "Massive VIP markdowns on hand-crafted luxury gift sets, chronographs, and artisanal collections. Claim your exclusive discount before the timer expires.",
    discount_tag: "UP TO 30% OFF",
    image:
      "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=800&auto=format&fit=crop",
    target_link: "/shop",
  };

  return (
    <>
      <section
        id="deals"
        className="section-pad relative overflow-hidden bg-surface dark:bg-[#0B0B12] text-ink dark:text-white transition-colors duration-500"
      >
        {/* Ambient background glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 20% 35%, rgba(108,77,255,0.20) 0%, transparent 55%), radial-gradient(ellipse at 80% 65%, rgba(255,209,102,0.12) 0%, transparent 50%)",
          }}
        />

        {/* Floating particles */}
        {PARTICLES.map((_, i) => (
          <motion.span
            key={i}
            className="absolute pointer-events-none rounded-full"
            style={{
              width: 2 + (i % 3),
              height: 2 + (i % 3),
              left: `${(i * 31 + 7) % 100}%`,
              top: `${(i * 47 + 13) % 100}%`,
              background:
                i % 3 === 0
                  ? "rgba(108,77,255,0.6)"
                  : i % 3 === 1
                  ? "rgba(255,209,102,0.5)"
                  : "rgba(255,255,255,0.3)",
            }}
            animate={{ y: [0, -30, 0], opacity: [0.1, 0.8, 0.1], scale: [1, 1.4, 1] }}
            transition={{ duration: 4.5 + (i % 4), repeat: Infinity, delay: i * 0.22, ease: "easeInOut" }}
          />
        ))}

        <Container className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.72, ease }}
            className="neumorphic-card rounded-[36px] p-6 sm:p-10 border border-line dark:border-white/10 relative overflow-hidden shadow-2xl"
          >
            {/* Gold hairline highlight */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-[2px] bg-gradient-to-r from-transparent via-[#FFD166] to-transparent" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

              {/* Left: Image */}
              <div className="lg:col-span-5 relative group">
                <div className="relative aspect-square sm:aspect-[4/3] lg:aspect-square rounded-[28px] overflow-hidden bg-black/5 dark:bg-black/40 border border-line dark:border-white/15 shadow-xl">
                  <img
                    src={currentBanner.image}
                    alt={currentBanner.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  {currentBanner.discount_tag && (
                    <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#EF4444] to-[#EC4899] text-white text-xs font-extrabold tracking-wider uppercase shadow-lg border border-white/20 flex items-center gap-1.5">
                      <FiZap size={14} /> {currentBanner.discount_tag}
                    </div>
                  )}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FFD166] flex items-center gap-1">
                      <Sparkles size={12} /> Signature Collection
                    </span>
                    <h4 className="font-serif italic text-lg sm:text-xl font-bold mt-0.5">
                      {currentBanner.title}
                    </h4>
                  </div>
                </div>
              </div>

              {/* Right: Countdown + CTA */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest bg-[#6C4DFF]/20 text-[#6C4DFF] dark:text-[#FFD166] border border-[#6C4DFF]/30 flex items-center gap-1.5">
                    <FiZap size={14} className="text-[#D97706] dark:text-[#FFD166]" />
                    Flash Sale • Limited Stock
                  </span>
                </div>

                <div>
                  <h2 className="font-serif italic text-3xl sm:text-4xl lg:text-5xl font-bold text-ink dark:text-white leading-tight">
                    Big Deals{" "}
                    <span className="not-italic font-sans bg-clip-text text-transparent bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166]">
                      Limited Time
                    </span>
                  </h2>
                  <p className="text-ink/70 dark:text-white/60 text-sm sm:text-base leading-relaxed mt-2 max-w-xl">
                    {currentBanner.subtitle}
                  </p>
                </div>

                {/* Live Countdown */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-ink/60 dark:text-white/60 uppercase tracking-wider">
                    <FiClock size={14} className="text-[#6C4DFF]" /> Time Remaining:
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <TimeUnit value={days} label="Days" />
                    <span className="text-xl font-bold text-ink/30 dark:text-white/30">:</span>
                    <TimeUnit value={hrs} label="Hours" />
                    <span className="text-xl font-bold text-ink/30 dark:text-white/30">:</span>
                    <TimeUnit value={mins} label="Mins" />
                    <span className="text-xl font-bold text-ink/30 dark:text-white/30">:</span>
                    <TimeUnit value={secs} label="Secs" />
                  </div>
                </div>

                {/* Stock progress bar */}
                <div className="space-y-2 max-w-md">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-ink/70 dark:text-white/70">Offer Stock Progress</span>
                    <span className="text-[#6C4DFF] dark:text-[#FFD166]">{progress}% Claimed</span>
                  </div>
                  <div className="w-full h-3 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden p-0.5 border border-line dark:border-white/10">
                    <motion.div
                      initial={{ width: "0%" }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] rounded-full"
                    />
                  </div>
                </div>

                {/* CTA Button — opens QuickView if product linked, else navigates */}
                <div className="pt-2">
                  {currentBanner.linked_product ? (
                    <button
                      onClick={() => setQuickViewProduct(currentBanner.linked_product)}
                      className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] text-white font-bold text-xs sm:text-sm tracking-widest uppercase shadow-[0_8px_25px_rgba(108,77,255,0.4)] hover:opacity-95 hover:scale-[1.02] transition-all"
                    >
                      Shop This Deal <FiArrowRight size={16} />
                    </button>
                  ) : (
                    <Link
                      to={currentBanner.target_link || "/shop"}
                      className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] text-white font-bold text-xs sm:text-sm tracking-widest uppercase shadow-[0_8px_25px_rgba(108,77,255,0.4)] hover:opacity-95 hover:scale-[1.02] transition-all"
                    >
                      Shop Limited Deals <FiArrowRight size={16} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </Container>
      </section>

      {/* Product Quick-View Modal */}
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </>
  );
}