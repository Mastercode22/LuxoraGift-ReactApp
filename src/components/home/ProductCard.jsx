import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FiHeart, FiEye, FiShoppingBag, FiStar, FiX, FiCheck, FiArrowRight } from "react-icons/fi";
import CloudinaryImage from "../ui/CloudinaryImage";
import Badge from "../ui/Badge";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import QuickViewModal from "../../pages/Shop/QuickViewModal";
const ease = [0.22, 1, 0.36, 1];
export default function ProductCard({
  product,
  index = 0
}) {
  
const [quickOpen, setQuickOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();
  const {
    addItem
  } = useCart();
  const {
    toggle,
    isWishlisted,
    remove
  } = useWishlist();
  const liked = isWishlisted(product.id);
  const discount = product.oldPrice && product.oldPrice > product.price ? Math.round(100 - product.price / product.oldPrice * 100) : null;
  const handleAdd = e => {
    e?.stopPropagation();
    addItem(product);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
      if (liked) remove(product.id);
    }, 600);
  };

  const getHoverImage = () => {
    const isMainUnsplash = product.image && product.image.includes("unsplash.com");
    const validGallery = (product.gallery || []).filter(img => {
      if (!img) return false;
      if (img === product.image) return false;
      if (!isMainUnsplash && img.includes("unsplash.com")) return false;
      return true;
    });
    if (validGallery.length > 0) return validGallery[0];
    if (product.hoverImage && (isMainUnsplash || !product.hoverImage.includes("unsplash.com"))) {
      return product.hoverImage;
    }
    return product.image;
  };

  return <>
      <motion.article initial={{
      opacity: 0,
      y: 28
    }} whileInView={{
      opacity: 1,
      y: 0
    }} viewport={{
      once: true,
      margin: "-10px"
    }} transition={{
      duration: 0.62,
      delay: index % 4 * 0.085,
      ease
    }} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onClick={() => navigate(`/products/${product.slug || product.id}`)} className="group relative neumorphic-card flex flex-col overflow-hidden cursor-pointer rounded-[28px] border border-line dark:border-white/10" style={{
      transition: "transform 500ms cubic-bezier(0.22,1,0.36,1), box-shadow 500ms cubic-bezier(0.22,1,0.36,1)",
      transform: hovered ? "translateY(-8px) rotateX(2deg)" : "translateY(0) rotateX(0deg)",
      boxShadow: hovered ? "0 20px 40px rgba(108,77,255,0.25), 0 0 0 1px rgba(255,255,255,0.15)" : "0 10px 30px rgba(0,0,0,0.1)"
    }}>
        {/* ── Image area ──────────────────────────────── */}
        <div className="relative overflow-hidden bg-black/5 dark:bg-section/30" style={{
        aspectRatio: "1 / 1"
      }}>
          {/* Badges — top-left */}
          {(product.badge || discount) && <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
              {product.badge && <Badge tone="dark" className="px-3 py-1.5 text-[11px] tracking-wide">{product.badge}</Badge>}
              {discount && <Badge tone="primary" className="px-3 py-1.5 text-[11px] tracking-wide">−{discount}%</Badge>}
            </div>}

          <motion.button onClick={e => {
          e.stopPropagation();
          toggle(product);
        }} aria-label={liked ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={liked} whileTap={{
          scale: 0.88
        }} className={`absolute top-3 right-3 z-10 flex items-center justify-center transition-all duration-350 ${liked ? "text-primary" : "text-primary/60 md:hover:text-primary"}`} style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          backdropFilter: "blur(8px)",
          background: "rgba(255, 255, 255, 0.25)"
        }}>
            <FiHeart size={15} className={`transition-colors duration-300 ${liked ? "fill-current" : "max-md:fill-current md:hover:fill-current"}`} />
          </motion.button>

          {/* Images — default & hover */}
          <div className="absolute inset-0">
            {/* Default */}
            <div className="absolute inset-0 transition-opacity duration-500" style={{
            opacity: hovered ? 0 : 1
          }}>
              <CloudinaryImage src={product.image} alt={product.name} aspect="h-full" />
            </div>
            {/* Hover / alt */}
            <div className="absolute inset-0 transition-all duration-700" style={{
            opacity: hovered ? 1 : 0
          }}>
              <CloudinaryImage 
                src={getHoverImage()} 
                alt="" 
                aspect="h-full" 
                className="scale-100 group-hover:scale-105 transition-transform duration-700" 
              />
            </div>
          </div>

          {/* Bottom action bar — slides up on hover */}
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-3.5 transition-all duration-400" style={{
          transform: hovered ? "translateY(0)" : "translateY(105%)",
          opacity: hovered ? 1 : 0,
          transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)"
        }}>
            <button onClick={e => {
            e.stopPropagation();
            setQuickOpen(true);
          }} className="flex-1 flex items-center justify-center gap-1.5 bg-surface/90 dark:bg-section/95 backdrop-blur-sm hover:bg-primary hover:text-white transition-all duration-300 font-bold uppercase text-ink dark:text-white" style={{
            borderRadius: 14,
            height: 42,
            fontSize: 10.5,
            letterSpacing: "0.1em",
            boxShadow: "0 4px 16px rgba(0,0,0,0.2)"
          }}>
              <FiEye size={12} />{"Quick View"}</button>
            <motion.button onClick={handleAdd} aria-label={`Add ${product.name} to bag`} whileTap={{
            scale: 0.90
          }} className={`flex items-center justify-center shrink-0 transition-all duration-300 ${justAdded ? "bg-success" : "bg-primary hover:bg-primary-dark"} text-white`} style={{
            width: 42,
            height: 42,
            borderRadius: "50%",
            boxShadow: justAdded ? "0 6px 18px rgba(0,200,83,0.38)" : "0 6px 18px rgba(124,58,237,0.35)"
          }}>
              <AnimatePresence mode="wait" initial={false}>
                {justAdded ? <motion.span key="c" initial={{
                scale: 0,
                rotate: -12
              }} animate={{
                scale: 1,
                rotate: 0
              }} exit={{
                scale: 0
              }}><FiCheck size={15} className="text-white" /></motion.span> : <motion.span key="b" initial={{
                scale: 0
              }} animate={{
                scale: 1
              }} exit={{
                scale: 0
              }}><FiShoppingBag size={14} /></motion.span>}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* ── Content area ────────────────────────────── */}
        <div className="flex flex-col gap-1.5 flex-1" style={{
        padding: "14px 16px 16px"
      }}>
          {/* Brand + Category */}
          <div className="flex items-center justify-between gap-1">
            <span style={{
            fontSize: 9.5,
            fontWeight: 700,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "var(--color-primary)"
          }}>
              {product.brand || product.category}
            </span>
            {product.brand && <span className="text-ink/60 dark:text-white/50" style={{
            fontSize: 9,
            fontWeight: 500,
            letterSpacing: "0.08em",
            textTransform: "uppercase"
          }}>
                {product.category}
              </span>}
          </div>

          {/* Name */}
          <h3 className="font-bold text-ink dark:text-white line-clamp-2 leading-snug group-hover:text-[#6C4DFF] dark:group-hover:text-[#FFD166] transition-colors" style={{
          fontSize: "clamp(13px, 1.4vw, 14.5px)",
          letterSpacing: "-0.005em",
          lineHeight: 1.36,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          minHeight: "calc(1.36em * 2)"
        }}>
            {product.name}
          </h3>

          {/* Rating row */}
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="flex items-center gap-[2px]">
              {Array.from({
              length: 5
            }).map((_, i) => <FiStar key={i} size={9.5} className={`text-amber-500 dark:text-[#FFD166] ${i < Math.round(product.rating) ? "fill-current" : "opacity-22"}`} />)}
            </div>
            <span className="text-xs text-ink/60 dark:text-white/50 font-medium">({product.reviews})</span>
            <span className="ml-auto stock-chip">{product.stock}</span>
          </div>

          {/* Price + cart */}
          <div className="flex flex-col gap-3 mt-3 pt-3 border-t border-line dark:border-white/10">
            <div className="flex items-baseline gap-2">
              <span className="text-ink dark:text-white font-extrabold text-lg tracking-tight">
                ${product.price}
              </span>
              {product.oldPrice && <span className="text-xs text-ink/40 dark:text-white/40 line-through">
                  ${product.oldPrice}
                </span>}
            </div>

            {/* Full-width Add to Cart button */}
            <motion.button onClick={handleAdd} whileTap={{
            scale: 0.98
          }} aria-label={`Add ${product.name} to bag`} className={`w-full py-2.5 flex items-center justify-center gap-2 font-bold uppercase transition-all duration-300 ${justAdded ? "bg-success text-white" : "bg-primary/10 text-primary hover:bg-primary hover:text-white"}`} style={{
            borderRadius: 12,
            fontSize: 11.5,
            letterSpacing: "0.08em"
          }}>
              <AnimatePresence mode="wait" initial={false}>
                {justAdded ? <motion.span key="c" initial={{
                scale: 0,
                rotate: -10
              }} animate={{
                scale: 1,
                rotate: 0
              }} className="flex items-center gap-1.5"><FiCheck size={14} />{"Added"}</motion.span> : <motion.span key="b" initial={{
                opacity: 0
              }} animate={{
                opacity: 1
              }} className="flex items-center gap-1.5"><FiShoppingBag size={13} />{"Add to Cart"}</motion.span>}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.article>

      {/* ══ Quick View Modal ══════════════════════════ */}
      {quickOpen && (
        <QuickViewModal product={product} onClose={() => setQuickOpen(false)} />
      )}
    </>;
}