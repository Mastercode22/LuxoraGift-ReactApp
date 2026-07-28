import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Sparkles, Zap, Gift, ArrowRight, Check, Star, ChevronLeft, ChevronRight } from "lucide-react";
import Container from "../ui/Container";
import SectionTitle from "../ui/SectionTitle";
import confetti from "canvas-confetti";
import { useCart } from "../../context/CartContext";
import { useHomeData } from "../../context/HomeContext";

export default function SuperDealsHub() {
  const { spotlightDeals = [] } = useHomeData();
  const SPOTLIGHT_ITEMS = spotlightDeals.length > 0 ? spotlightDeals : [];
  const [claimedVoucher, setClaimedVoucher] = useState(false);
  const [addedItem, setAddedItem] = useState(null);
  const { addItem } = useCart();
  const scrollRef = useRef(null);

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

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const offset = direction === "left" ? -clientWidth : clientWidth;
      scrollRef.current.scrollTo({
        left: scrollLeft + offset,
        behavior: "smooth"
      });
    }
  };

  return (
    <section className="section-pad bg-surface dark:bg-[#0B0B12] text-ink dark:text-white relative overflow-hidden transition-colors duration-500">
      {/* Background Glow */}
      <div className="absolute top-1/3 left-10 w-96 h-96 bg-[#6C4DFF]/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#FFD166]/10 rounded-full blur-[130px] pointer-events-none" />

      <Container className="relative z-10 space-y-8 sm:space-y-12">
        {/* Header Title */}
        <SectionTitle
          eyebrow="FLAGSHIP SHOWCASE"
          title="Apple-Grade Craftsmanship. Direct Vault Prices."

        />

        {/* Outer scroll stage wrapper to position arrows on the edges */}
        <div className="relative group/arrows">
          {/* Edge Left Arrow Button */}
          <button
            onClick={() => handleScroll("left")}
            className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-black/50 hover:bg-[#6C4DFF] text-white border border-white/10 flex items-center justify-center backdrop-blur-md transition-all shadow-xl active:scale-95 opacity-0 group-hover/arrows:opacity-100 max-lg:opacity-100"
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} />
          </button>

          {/* Edge Right Arrow Button */}
          <button
            onClick={() => handleScroll("right")}
            className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white flex items-center justify-center transition-all shadow-xl active:scale-95 opacity-0 group-hover/arrows:opacity-100 max-lg:opacity-100"
            aria-label="Scroll right"
          >
            <ChevronRight size={20} />
          </button>

          {/* Scrollable Container
              - Maintained in exactly one row (flex-row flex-nowrap) on all devices
              - Mobile: w-[calc((100%-48px)/4)] displays exactly 4 products side-by-side
              - Desktop: lg:w-[calc((100%-64px)/3)] displays exactly 3 products side-by-side */}
          <div
            ref={scrollRef}
            className="flex flex-row flex-nowrap overflow-x-auto gap-4 lg:gap-8 pb-6 scrollbar-none snap-x snap-mandatory scroll-smooth"
          >
            {SPOTLIGHT_ITEMS.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className="neumorphic-card rounded-[18px] lg:rounded-[36px] p-3 lg:p-7 border border-line dark:border-white/10 flex flex-col justify-between relative overflow-hidden group hover:border-[#6C4DFF]/50 transition-all duration-500 shadow-xl w-[calc((100%-48px)/4)] lg:w-[calc((100%-64px)/3)] shrink-0 snap-start h-auto"
              >
                {/* Background Glow Overlay */}
                <div className={`absolute inset-0 bg-gradient-to-b ${item.gradient_class || item.gradient || 'from-[#6C4DFF]/20 via-[#A855F7]/10 to-transparent'} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />

                <div>
                  {/* Tag & Rating */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 sm:gap-2 mb-2 lg:mb-4 relative z-10">
                    <span className="px-2 py-0.5 lg:px-3 lg:py-1 rounded-full text-[8px] lg:text-[10px] font-extrabold uppercase tracking-widest bg-[#6C4DFF]/20 text-[#6C4DFF] dark:text-[#FFD166] border border-[#6C4DFF]/30 truncate max-w-full">
                      {item.tag}
                    </span>
                    <div className="flex items-center gap-0.5 lg:gap-1 text-[9px] lg:text-xs font-bold text-ink dark:text-white shrink-0">
                      <Star size={11} className="text-[#D97706] dark:text-[#FFD166] fill-current" />
                      <span>{item.rating}</span>
                      <span className="text-ink/40 dark:text-white/40 font-normal text-[8px] lg:text-xs hidden lg:inline">({item.reviews})</span>
                    </div>
                  </div>

                  {/* Product Image Stage */}
                  <div className="relative rounded-[12px] lg:rounded-[24px] overflow-hidden mb-2 lg:mb-5 bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 shadow-inner group-hover:scale-102 transition-transform duration-500">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 sm:h-24 lg:h-44 w-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {/* Name */}
                  <h3 className="font-serif italic text-[10px] sm:text-xs lg:text-2xl font-bold text-ink dark:text-white mb-1 lg:mb-3 line-clamp-1 group-hover:text-[#6C4DFF] dark:group-hover:text-[#FFD166] transition-colors">
                    {item.name}
                  </h3>

                  {/* Specs list (desktop only) */}
                  <ul className="space-y-1.5 sm:space-y-2 mb-4 sm:mb-6 text-[11px] sm:text-xs text-ink/70 dark:text-white/70 font-medium hidden lg:block">
                    {(item.specs || []).map((spec, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check size={13} className="text-emerald-500 shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Price & Action Button */}
                <div className="pt-2 lg:pt-4 border-t border-line dark:border-white/10 flex items-center justify-between gap-1.5 lg:gap-4 relative z-10">
                  <div>
                    <div className="flex items-baseline gap-1 lg:gap-2">
                      <span className="text-xs sm:text-sm lg:text-2xl font-extrabold text-ink dark:text-white">
                        ${item.price ? Number(item.price).toFixed(0) : '0'}
                      </span>
                      {item.oldPrice && (
                        <span className="text-[9px] sm:text-[10px] lg:text-xs text-ink/40 dark:text-white/40 line-through">
                          ${Number(item.oldPrice).toFixed(0)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleAddToCart(item)}
                    className={`px-2 py-1.5 lg:px-5 lg:py-3 rounded-lg lg:rounded-2xl font-bold text-[8px] lg:text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1 shadow-md ${
                      addedItem === item.id
                        ? "bg-emerald-500 text-white"
                        : "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white hover:opacity-95"
                    }`}
                  >
                    {addedItem === item.id ? (
                      <Check size={11} />
                    ) : (
                      <ArrowRight size={11} />
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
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
