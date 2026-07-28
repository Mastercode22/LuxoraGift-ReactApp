import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronRight, 
  Star, 
  Heart, 
  Share2, 
  Minus, 
  Plus, 
  Truck, 
  ShieldCheck, 
  Clock, 
  Gift, 
  Check,
  ShoppingBag,
  ArrowRight
} from "lucide-react";

import { fetchProductBySlug, fetchProducts } from "../services/productService";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import Container from "../components/ui/Container";
import CloudinaryImage from "../components/ui/CloudinaryImage";
import ProductCard from "../components/home/ProductCard";

export default function Product() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selections, setSelections] = useState({});
  const [activeTab, setActiveTab] = useState("description");
  const [justAdded, setJustAdded] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // 3D Perspective Tilt for Main Product Image Stage
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const imageStageRef = useRef(null);

  const { addItem, openCart } = useCart();
  const { toggle, isWishlisted } = useWishlist();

  useEffect(() => {
    let isMounted = true;
    fetchProductBySlug(slug)
      .then((data) => {
        if (isMounted && data) {
          setProduct(data);
          setActiveImage(0);
          setQuantity(1);
        }
      })
      .catch(() => {
        setProduct(null);
      });

    fetchProducts().then((data) => {
      if (isMounted && data) {
        setProducts(data);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleStageMouseMove = (e) => {
    if (!imageStageRef.current) return;
    const rect = imageStageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setRotateX(-y / 15);
    setRotateY(x / 15);
  };

  const handleStageMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  if (!product) {
    return (
      <div className="pt-40 pb-24 text-center min-h-[60vh] flex flex-col items-center justify-center bg-surface dark:bg-[#0F0F11] text-ink dark:text-white">
        <h1 className="text-3xl font-serif text-ink dark:text-white mb-4">Product Not Found</h1>
        <Link to="/shop" className="px-8 py-3 bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-bold rounded-2xl shadow-lg">
          Return To Luxury Collection
        </Link>
      </div>
    );
  }

  const liked = isWishlisted(product.id);
  const discount = product.oldPrice && product.oldPrice > product.price
    ? Math.round(100 - (product.price / product.oldPrice) * 100)
    : null;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem(product);
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    openCart();
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const TABS = [
    { id: "description", label: "Description" },
    { id: "specifications", label: "Specifications" },
    { id: "shipping", label: "Express Shipping" },
    { id: "returns", label: "Vault Returns" },
  ];

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const galleryImages = product.gallery || [product.image];

  return (
    <div className="pt-[110px] pb-28 min-h-screen bg-gradient-to-b from-[#F8F9FA] via-[#F1F2F6] to-[#F8F9FA] dark:from-[#0F0F11] dark:via-[#1B1B25] dark:to-[#0F0F11] text-ink dark:text-white relative selection:bg-[#6C4DFF] selection:text-white transition-colors duration-500">
      {/* Background ambient glowing particles/orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-1/4 left-10 w-96 h-96 bg-[#2D1B69]/10 dark:bg-[#2D1B69]/30 rounded-full blur-[130px] animate-floatySlow" />
        <div className="absolute top-2/3 right-10 w-[30rem] h-[30rem] bg-[#6C4DFF]/10 dark:bg-[#6C4DFF]/15 rounded-full blur-[150px] animate-floaty" />
        <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-[#A855F7]/10 rounded-full blur-[110px]" />
      </div>

      <Container className="relative z-10">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs font-semibold text-ink/50 dark:text-white/50 mb-8 uppercase tracking-widest">
          <Link to="/" className="hover:text-ink dark:hover:text-white transition-colors">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop" className="hover:text-ink dark:hover:text-white transition-colors">Shop</Link>
          <ChevronRight size={14} />
          <span className="text-[#6C4DFF] dark:text-[#FFD166]">{product.category}</span>
        </div>

        {/* Product Grid: Left Image Stage + Right Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start mb-20">
          
          {/* ── LEFT COLUMN: 3D STAGE & GALLERY ────────────────────────── */}
          <div className="lg:col-span-6 space-y-6">
            {/* 3D Perspective Main Image Stage */}
            <div className="perspective-1000">
              <motion.div
                ref={imageStageRef}
                onMouseMove={handleStageMouseMove}
                onMouseLeave={handleStageMouseLeave}
                style={{
                  rotateX,
                  rotateY,
                  transformStyle: "preserve-3d",
                }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="neumorphic-card rounded-[36px] p-6 sm:p-8 relative overflow-hidden border border-line dark:border-white/20 aspect-square flex items-center justify-center group cursor-crosshair"
              >
                {/* Background Ambient Aura */}
                <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-[#FFD166]/15 via-[#A855F7]/20 to-transparent rounded-full blur-3xl pointer-events-none" />
                
                {/* Badges */}
                <div className="absolute top-6 left-6 z-20 flex flex-col gap-2 pointer-events-none">
                  {discount && (
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#EF4444] text-white shadow-lg tracking-wider uppercase border border-white/20">
                      −{discount}% VIP OFF
                    </span>
                  )}
                  {product.badge && (
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-gradient-to-r from-[#FFD166] to-[#F59E0B] text-black shadow-lg tracking-wider uppercase">
                      {product.badge}
                    </span>
                  )}
                </div>

                {/* Wishlist Floating Glass Action Button */}
                <button
                  onClick={() => toggle(product)}
                  className={`absolute top-6 right-6 z-20 w-12 h-12 rounded-full backdrop-blur-xl border border-line dark:border-white/20 flex items-center justify-center transition-all duration-300 shadow-xl ${
                    liked
                      ? "bg-[#EC4899] text-white shadow-[0_0_20px_rgba(236,72,153,0.5)] scale-110"
                      : "bg-surface/80 dark:bg-black/60 text-ink/80 dark:text-white/80 hover:text-ink dark:hover:text-white"
                  }`}
                  title={liked ? "Remove from Wishlist" : "Save to Wishlist"}
                >
                  <Heart size={20} className={liked ? "fill-current" : ""} />
                </button>

                {/* Main Product Image */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeImage}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full flex items-center justify-center p-4"
                  >
                    <CloudinaryImage
                      src={galleryImages[activeImage] || product.image}
                      alt={product.name}
                      aspect="h-full"
                      className="object-cover rounded-[28px] shadow-2xl max-h-full"
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Thumbnail Gallery Carousel */}
            {galleryImages.length > 1 && (
              <div className="flex items-center gap-4 overflow-x-auto pb-2 custom-scrollbar">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`relative w-22 h-22 rounded-2xl overflow-hidden shrink-0 neumorphic-card border-2 transition-all duration-300 p-1 ${
                      activeImage === idx
                        ? "border-[#6C4DFF] shadow-[0_0_20px_rgba(108,77,255,0.4)] scale-105"
                        : "border-line dark:border-white/10 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover rounded-xl" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT COLUMN: LUXURY PRODUCT DETAILS ─────────────────────── */}
          <div className="lg:col-span-6 neumorphic-card rounded-[36px] p-8 sm:p-10 border border-line dark:border-white/10 space-y-8">
            
            {/* Header Brand & Category */}
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest bg-[#6C4DFF]/20 text-[#6C4DFF] border border-[#6C4DFF]/30">
                  {product.brand || product.category || "Luxora Exclusive"}
                </span>
                <span className="text-ink/50 dark:text-white/40 text-xs font-mono">SKU: {product.sku || "LUX-9041"}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif italic text-ink dark:text-white leading-tight tracking-wide mb-4">
                {product.name}
              </h1>

              {/* Rating & Stock */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                <div className="flex items-center gap-1 bg-black/5 dark:bg-black/40 px-3 py-1.5 rounded-xl border border-line dark:border-white/10">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={`${i < Math.round(product.rating || 5) ? "text-[#FFD166] fill-current" : "text-ink/20 dark:text-white/20"}`}
                    />
                  ))}
                  <span className="text-ink dark:text-white font-bold ml-1.5">{product.rating || 5.0}</span>
                  <span className="text-ink/50 dark:text-white/40 font-normal">({product.reviews || 24} Reviews)</span>
                </div>

                <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                  <Check size={14} /> In Vault Stock ({product.stock || "In Stock"})
                </span>
              </div>
            </div>

            {/* Price Tag */}
            <div className="p-6 rounded-[24px] bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 flex items-baseline justify-between">
              <div>
                <p className="text-ink/60 dark:text-white/50 text-xs uppercase tracking-wider font-medium mb-1">VIP Luxury Price</p>
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl sm:text-5xl font-extrabold text-ink dark:text-white tracking-tight">
                    ${product.price}
                  </span>
                  {product.oldPrice && (
                    <span className="text-xl text-ink/40 dark:text-white/40 line-through font-semibold">
                      ${product.oldPrice}
                    </span>
                  )}
                </div>
              </div>

              {discount && (
                <div className="text-right">
                  <span className="text-xs font-bold text-[#D97706] dark:text-[#FFD166] uppercase tracking-widest bg-[#FFD166]/20 px-3 py-1.5 rounded-full border border-[#FFD166]/30">
                    Save ${(product.oldPrice - product.price).toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            {/* Options Selection */}
            {product.options && product.options.map((opt) => (
              <div key={opt.name} className="space-y-3">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-ink/80 dark:text-white/80">{opt.name}</span>
                  <span className="text-[#6C4DFF] dark:text-[#FFD166]">{selections[opt.name]}</span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {opt.choices.map((choice) => {
                    const isSelected = selections[opt.name] === choice;
                    return (
                      <button
                        key={choice}
                        onClick={() => setSelections((prev) => ({ ...prev, [opt.name]: choice }))}
                        className={`px-5 py-2.5 rounded-2xl text-xs font-bold tracking-wide transition-all ${
                          isSelected
                            ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow-[0_4px_20px_rgba(108,77,255,0.4)] scale-105 border border-white/20"
                            : "bg-black/5 dark:bg-black/40 text-ink/70 dark:text-white/70 hover:text-ink dark:hover:text-white border border-line dark:border-white/10 hover:border-[#6C4DFF]/40"
                        }`}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* Quantity Box */}
                <div className="flex items-center justify-between bg-black/5 dark:bg-black/40 rounded-2xl border border-line dark:border-white/10 p-1.5 w-full sm:w-36 shrink-0">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 text-ink/80 dark:text-white/80 hover:text-ink dark:hover:text-white flex items-center justify-center font-bold text-lg transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="text-base font-extrabold text-ink dark:text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 text-ink/80 dark:text-white/80 hover:text-ink dark:hover:text-white flex items-center justify-center font-bold text-lg transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                {/* Add to Bag Button */}
                <button
                  onClick={handleAddToCart}
                  className={`flex-1 w-full py-4 rounded-2xl font-bold text-xs sm:text-sm tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2.5 shadow-lg ${
                    justAdded
                      ? "bg-emerald-500 text-white shadow-emerald-500/40 scale-[1.02]"
                      : "bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] text-white hover:opacity-95 hover:scale-[1.01] shadow-[0_8px_30px_rgba(108,77,255,0.4)]"
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check size={18} /> Added to Shopping Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={18} /> Add To Shopping Bag
                    </>
                  )}
                </button>
              </div>

              {/* Buy Now Button & Share */}
              <div className="flex items-center gap-4">
                <button
                  onClick={handleBuyNow}
                  className="flex-1 py-3.5 rounded-2xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 border border-line dark:border-white/20 text-ink dark:text-white font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-md hover:scale-[1.01]"
                >
                  Instant VIP Checkout
                </button>

                <button
                  onClick={handleShare}
                  className="px-5 py-3.5 rounded-2xl bg-black/5 dark:bg-black/40 hover:bg-black/10 dark:hover:bg-black/60 border border-line dark:border-white/10 text-ink/80 dark:text-white/80 hover:text-ink dark:hover:text-white text-xs font-bold transition-all flex items-center gap-2"
                  title="Share Item"
                >
                  <Share2 size={16} />
                  {copiedShare ? "Link Copied!" : "Share"}
                </button>
              </div>
            </div>

            {/* VIP Trust Badges */}
            <div className="grid grid-cols-2 gap-3 pt-6 border-t border-line dark:border-white/10 text-xs">
              <div className="bg-black/5 dark:bg-black/30 p-3.5 rounded-2xl border border-line dark:border-white/10 flex items-center gap-3">
                <Truck size={18} className="text-[#6C4DFF] shrink-0" />
                <div>
                  <p className="text-ink dark:text-white font-bold">Express Vault Shipping</p>
                  <p className="text-ink/50 dark:text-white/50 text-[10px]">Fully insured & tracked</p>
                </div>
              </div>

              <div className="bg-black/5 dark:bg-black/30 p-3.5 rounded-2xl border border-line dark:border-white/10 flex items-center gap-3">
                <ShieldCheck size={18} className="text-[#A855F7] shrink-0" />
                <div>
                  <p className="text-ink dark:text-white font-bold">Certificate of Authenticity</p>
                  <p className="text-ink/50 dark:text-white/50 text-[10px]">100% Genuine Luxora item</p>
                </div>
              </div>

              <div className="bg-black/5 dark:bg-black/30 p-3.5 rounded-2xl border border-line dark:border-white/10 flex items-center gap-3">
                <Clock size={18} className="text-[#D97706] dark:text-[#FFD166] shrink-0" />
                <div>
                  <p className="text-ink dark:text-white font-bold">30-Day Guarantee</p>
                  <p className="text-ink/50 dark:text-white/50 text-[10px]">Hassle-free vault returns</p>
                </div>
              </div>

              <div className="bg-black/5 dark:bg-black/30 p-3.5 rounded-2xl border border-line dark:border-white/10 flex items-center gap-3">
                <Gift size={18} className="text-[#EC4899] shrink-0" />
                <div>
                  <p className="text-ink dark:text-white font-bold">Signature Gift Packaging</p>
                  <p className="text-ink/50 dark:text-white/50 text-[10px]">Complementary gift box</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ── TABS SECTION: DESCRIPTION / SPECS / SHIPPING / RETURNS ─────── */}
        <div className="neumorphic-card rounded-[36px] p-8 sm:p-12 border border-line dark:border-white/10 mb-20">
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-10 border-b border-line dark:border-white/10 pb-6 mb-8">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-2 font-bold uppercase tracking-widest text-xs sm:text-sm transition-all duration-300 ${
                  activeTab === tab.id
                    ? "text-[#6C4DFF] dark:text-[#FFD166] scale-105"
                    : "text-ink/50 dark:text-white/50 hover:text-ink dark:hover:text-white"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="product-tab-indicator"
                    className="absolute -bottom-6 left-0 right-0 h-1 bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] rounded-full shadow-glow"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="max-w-3xl mx-auto text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="text-ink/80 dark:text-white/80 leading-relaxed text-base sm:text-lg font-light whitespace-pre-wrap"
              >
                {activeTab === "description" ? (
                  product.description || "Crafted to perfection using the finest materials, this Luxora item embodies luxury, elegance, and timeless craftsmanship."
                ) : activeTab === "specifications" ? (
                  product.specifications || "Dimensions: Standard Luxury Fit\nMaterial: Premium Certified\nWarranty: 2-Year International Luxora Warranty\nOrigin: Handcrafted Signature Vault"
                ) : activeTab === "shipping" ? (
                  "Complimentary express insured courier delivery within 2-4 business days worldwide. Every order arrives in our signature velvet luxury gift box with a certificate of authenticity."
                ) : (
                  "We offer 30-day effortless returns and exchanges for all unopened items in original luxury packaging. Contact our 24/7 VIP Concierge team for complimentary return labels."
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* ── RELATED PRODUCTS SHOWCASE ────────────────────────────────────── */}
        {relatedProducts.length > 0 && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#6C4DFF] dark:text-[#FFD166] uppercase tracking-wider">Curated Recommendations</span>
                <h2 className="font-serif italic text-3xl sm:text-4xl text-ink dark:text-white mt-1">You May Also Like</h2>
              </div>
              <Link to="/shop" className="text-xs font-bold text-[#6C4DFF] hover:text-[#A855F7] flex items-center gap-1 transition-colors">
                Explore Full Collection <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
              {relatedProducts.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        )}

      </Container>
    </div>
  );
}