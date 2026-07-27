import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Zap, ShieldCheck, Gift, ArrowRight, Check, Star, Lock } from "lucide-react";
import Container from "../ui/Container";
import SectionTitle from "../ui/SectionTitle";
import confetti from "canvas-confetti";
import { useCart } from "../../context/CartContext";

const SPOTLIGHT_ITEMS = [
  {
    id: "spotlight-1",
    name: "Luxora Pro Chronograph Watch",
    tag: "APPLE-GRADE PRECISION",
    price: 420.00,
    oldPrice: 580.00,
    rating: 5.0,
    reviews: 142,
    specs: ["Sapphire Crystal Glass", "Swiss Automatic Movement", "Waterproof 50M"],
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop",
    gradient: "from-[#6C4DFF]/20 via-[#A855F7]/10 to-transparent",
  },
  {
    id: "spotlight-2",
    name: "Spatial Audio Headphones",
    tag: "PRO SOUND ARCHITECTURE",
    price: 279.00,
    oldPrice: 349.00,
    rating: 4.9,
    reviews: 381,
    specs: ["Active Noise Cancellation", "40-Hour Battery Life", "Memory Foam Cushions"],
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop",
    gradient: "from-[#3B82F6]/20 via-[#06B6D4]/10 to-transparent",
  },
  {
    id: "spotlight-3",
    name: "Royal Amber Perfume Vault",
    tag: "HAND-BLENDED ESSENCE",
    price: 320.00,
    oldPrice: 395.00,
    rating: 5.0,
    reviews: 219,
    specs: ["Organic Botanical Oils", "Hand-blown Crystal Bottle", "24H Long Lasting"],
    image: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?q=80&w=600&auto=format&fit=crop",
    gradient: "from-[#FFD166]/20 via-[#F59E0B]/10 to-transparent",
  },
  {
    id: "spotlight-4",
    name: "Diamond Sparkle Gift Set",
    tag: "SIGNATURE VAULT EDITION",
    price: 210.00,
    oldPrice: 285.00,
    rating: 5.0,
    reviews: 198,
    specs: ["Hand-set Lab Diamonds", "18K Gold Plated Chain", "Velvet Gift Box"],
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600&auto=format&fit=crop",
    gradient: "from-[#EC4899]/20 via-[#6C4DFF]/10 to-transparent",
  },
];

export default function SuperDealsHub() {
  const [claimedVoucher, setClaimedVoucher] = useState(false);
  const [addedItem, setAddedItem] = useState(null);
  const { addItem } = useCart();

  const handleClaimVoucher = () => {
    if (claimedVoucher) return;
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#6C4DFF", "#A855F7", "#FFD166", "#10B981"]
    });
    setClaimedVoucher(true);
  };

  const handleAddToCart = (product) => {
    addItem(product);
    setAddedItem(product.id);
    setTimeout(() => setAddedItem(null), 1800);
  };

  return (
    <section className="section-pad bg-surface dark:bg-[#0B0B12] text-ink dark:text-white relative overflow-hidden transition-colors duration-500">
      {/* Background Glow */}
      <div className="absolute top-1/3 left-10 w-96 h-96 bg-[#6C4DFF]/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#FFD166]/10 rounded-full blur-[130px] pointer-events-none" />

      <Container className="relative z-10 space-y-8 sm:space-y-12">
        <SectionTitle
          eyebrow="FLAGSHIP SHOWCASE"
          title="Apple-Grade Craftsmanship. Direct Vault Prices."
          description="Experience world-class engineering, certified authenticity, and instant VIP voucher rewards."
        />

        {/* 2 Rows x 2 Columns Grid on Mobile/Small Screens */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 lg:gap-8">
          {SPOTLIGHT_ITEMS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: idx * 0.08 }}
              className="neumorphic-card rounded-[28px] sm:rounded-[36px] p-4 sm:p-7 border border-line dark:border-white/10 flex flex-col justify-between relative overflow-hidden group hover:border-[#6C4DFF]/50 transition-all duration-500 shadow-xl"
            >
              {/* Background Glow Overlay */}
              <div className={`absolute inset-0 bg-gradient-to-b ${item.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />

              <div>
                {/* Tag & Rating */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 sm:gap-2 mb-3 sm:mb-4 relative z-10">
                  <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest bg-[#6C4DFF]/20 text-[#6C4DFF] dark:text-[#FFD166] border border-[#6C4DFF]/30 truncate max-w-full">
                    {item.tag}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-ink dark:text-white shrink-0">
                    <Star size={12} className="text-[#D97706] dark:text-[#FFD166] fill-current" />
                    <span>{item.rating}</span>
                    <span className="text-ink/40 dark:text-white/40 font-normal text-[10px] sm:text-xs">({item.reviews})</span>
                  </div>
                </div>

                {/* Product Image Stage */}
                <div className="relative aspect-square sm:aspect-[4/3] rounded-[20px] sm:rounded-[24px] overflow-hidden mb-3 sm:mb-5 bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 shadow-inner group-hover:scale-102 transition-transform duration-500">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Name & Specs */}
                <h3 className="font-serif italic text-base sm:text-2xl font-bold text-ink dark:text-white mb-2 sm:mb-3 line-clamp-1 group-hover:text-[#6C4DFF] dark:group-hover:text-[#FFD166] transition-colors">
                  {item.name}
                </h3>

                <ul className="space-y-1.5 sm:space-y-2 mb-4 sm:mb-6 text-[11px] sm:text-xs text-ink/70 dark:text-white/70 font-medium hidden sm:block">
                  {item.specs.map((spec, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Check size={13} className="text-emerald-500 shrink-0" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Price & Action Button */}
              <div className="pt-3 sm:pt-4 border-t border-line dark:border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-4 relative z-10">
                <div>
                  <p className="text-[9px] sm:text-[10px] uppercase font-bold text-ink/50 dark:text-white/40 tracking-wider hidden sm:block">Vault Price</p>
                  <div className="flex items-baseline gap-1.5 sm:gap-2">
                    <span className="text-lg sm:text-2xl font-extrabold text-ink dark:text-white">${item.price.toFixed(0)}</span>
                    <span className="text-[11px] sm:text-xs text-ink/40 dark:text-white/40 line-through">${item.oldPrice.toFixed(0)}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleAddToCart(item)}
                  className={`w-full sm:w-auto px-3 py-2 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl font-bold text-[10px] sm:text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1 shadow-md ${
                    addedItem === item.id
                      ? "bg-emerald-500 text-white"
                      : "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white hover:opacity-95"
                  }`}
                >
                  {addedItem === item.id ? (
                    <>
                      <Check size={13} /> Added
                    </>
                  ) : (
                    <>
                      Buy <ArrowRight size={13} />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Temu-Style High-Converting VIP Mystery Voucher Chest */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-vip-card rounded-[32px] sm:rounded-[36px] p-5 sm:p-10 border border-line dark:border-white/20 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 shadow-2xl"
        >
          <div className="flex items-center gap-4 sm:gap-5 relative z-10">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#FFD166] via-[#F59E0B] to-[#A855F7] p-0.5 shadow-lg shrink-0">
              <div className="w-full h-full bg-[#0F0F11] rounded-[14px] flex items-center justify-center text-[#FFD166]">
                <Gift size={24} className="sm:w-8 sm:h-8 animate-bounce" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <Zap size={12} /> INSTANT REWARD UNLOCKED
                </span>
              </div>
              <h3 className="text-xl sm:text-3xl font-extrabold text-ink dark:text-white">
                Claim Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#FFD166] to-[#A855F7]">$50 VIP Instant Voucher</span>
              </h3>
              <p className="text-ink/70 dark:text-white/70 text-xs sm:text-sm mt-1 max-w-lg">
                Exclusive flash perk available for today's store visitors. Applies automatically at checkout with free express shipping.
              </p>
            </div>
          </div>

          <button
            onClick={handleClaimVoucher}
            disabled={claimedVoucher}
            className={`w-full md:w-auto shrink-0 px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-extrabold text-xs sm:text-sm uppercase tracking-widest transition-all duration-300 shadow-xl flex items-center justify-center gap-2 ${
              claimedVoucher
                ? "bg-emerald-500 text-white cursor-not-allowed border border-emerald-400"
                : "bg-gradient-to-r from-[#FFD166] via-[#F59E0B] to-[#A855F7] text-black hover:scale-105 active:scale-95 shadow-[#FFD166]/30"
            }`}
          >
            {claimedVoucher ? (
              <>
                <Check size={16} /> $50 Voucher Applied to Cart
              </>
            ) : (
              <>
                <Sparkles size={16} /> Claim $50 Instant Voucher
              </>
            )}
          </button>
        </motion.div>
      </Container>
    </section>
  );
}
