import { motion } from "framer-motion";
import { FiHeart, FiMaximize2, FiShoppingCart, FiStar } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";

export default function ShopProductCard({
  product,
  viewMode,
  onQuickView
}) {
  const {
    isWishlisted: checkWishlist,
    toggle: toggleWishlistContext
  } = useWishlist();
  const { addItem } = useCart();
  
  const isWishlisted = checkWishlist(product.id);

  const toggleWishlist = (e) => {
    e.preventDefault();
    toggleWishlistContext(product);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem(product);
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    onQuickView(product);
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

  // Determine card layout based on viewMode
  if (viewMode === 'list') {
    return (
      <Link 
        to={`/products/${product.slug || product.id}`} 
        className="group flex flex-col sm:flex-row gap-6 p-4 neumorphic-card border border-line dark:border-white/10 rounded-[28px] transition-all duration-300 hover:shadow-[0_20px_40px_rgba(108,77,255,0.2)] hover:border-[#6C4DFF]/40 hover:-translate-y-1"
      >
        <div className="relative w-full sm:w-64 h-48 rounded-2xl overflow-hidden shrink-0 bg-black/5 dark:bg-black/40 border border-line dark:border-white/10">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-0" />
          <img 
            src={getHoverImage()} 
            alt={product.name} 
            className="w-full h-full object-cover absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" 
          />
          {product.badge && (
            <div className="absolute top-3 left-3 px-3 py-1 bg-surface/90 dark:bg-black/80 backdrop-blur-md text-[#6C4DFF] dark:text-[#FFD166] text-xs font-bold tracking-wider uppercase rounded-full border border-line dark:border-white/10 shadow-lg">
              {product.badge}
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col justify-center">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-[#6C4DFF] text-xs font-bold uppercase tracking-wider mb-1">{product.brand}</p>
              <h3 className="text-xl font-bold text-ink dark:text-white group-hover:text-[#6C4DFF] dark:group-hover:text-[#FFD166] transition-colors">{product.name}</h3>
            </div>
            <button 
              onClick={toggleWishlist} 
              className={`p-3 rounded-full transition-all duration-300 shadow-sm ${isWishlisted ? 'bg-[#EC4899] text-white' : 'neumorphic-button text-ink/70 dark:text-white/70 hover:text-ink dark:hover:text-white'}`}
            >
              <FiHeart size={18} className={isWishlisted ? 'fill-current' : ''} />
            </button>
          </div>

          <div className="flex items-center gap-1.5 mb-4">
            <FiStar className="text-[#D97706] dark:text-[#FFD166] fill-current" size={14} />
            <span className="text-sm font-bold text-ink dark:text-white">{product.rating}</span>
            <span className="text-xs text-ink/50 dark:text-white/50">({product.reviews})</span>
          </div>

          <p className="text-ink/70 dark:text-white/60 text-sm line-clamp-2 mb-6 max-w-xl">{product.description}</p>

          <div className="flex items-center justify-between mt-auto">
            <div className="flex items-end gap-2">
              <span className="text-2xl font-extrabold text-ink dark:text-white">${product.price}</span>
              {product.oldPrice && <span className="text-sm text-ink/40 dark:text-white/40 line-through mb-1">${product.oldPrice}</span>}
            </div>
            <div className="flex gap-2">
              <button onClick={handleQuickView} className="px-5 py-2.5 rounded-xl neumorphic-button text-ink dark:text-white font-medium text-sm transition-all">Quick View</button>
              <button onClick={handleAddToCart} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-bold text-sm hover:opacity-90 transition-all shadow-md">Add To Cart</button>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link 
      to={`/products/${product.slug || product.id}`} 
      className="group block relative neumorphic-card border border-line dark:border-white/10 rounded-[28px] overflow-hidden transition-all duration-500 hover:shadow-[0_20px_40px_rgba(108,77,255,0.25)] hover:border-[#6C4DFF]/40 hover:-translate-y-1.5"
    >
      {/* Image Container */}
      <div className={`relative w-full overflow-hidden bg-black/5 dark:bg-black/40 ${viewMode === 'compact' ? 'h-48' : 'h-72 lg:h-80'}`}>
        <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-opacity duration-700 ease-in-out group-hover:opacity-0" />
        <img 
          src={getHoverImage()} 
          alt={product.name} 
          className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-700 ease-in-out group-hover:opacity-100 scale-105 group-hover:scale-100" 
        />
        
        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10 pointer-events-none">
          {product.badge ? (
            <span className="px-3 py-1.5 bg-surface/90 dark:bg-black/80 backdrop-blur-md text-[#6C4DFF] dark:text-[#FFD166] text-xs font-bold tracking-wider uppercase rounded-full shadow-lg border border-line dark:border-white/10">
              {product.badge}
            </span>
          ) : <div />}
          <button 
            onClick={toggleWishlist} 
            className={`pointer-events-auto p-2.5 rounded-full transition-all duration-300 shadow-xl ${isWishlisted ? 'bg-[#EC4899] text-white' : 'bg-surface/80 dark:bg-black/60 backdrop-blur-md border border-line dark:border-white/20 text-ink/80 dark:text-white/80 hover:text-ink dark:hover:text-white'}`}
          >
            <FiHeart size={16} className={isWishlisted ? 'fill-current' : ''} />
          </button>
        </div>

        {/* Hover Quick Actions */}
        <div className="absolute inset-x-4 bottom-4 flex gap-2 opacity-0 translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 z-20">
          <button 
            onClick={handleAddToCart} 
            className="flex-1 py-3 bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white text-xs font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <FiShoppingCart size={16} />Add To Cart
          </button>
          <button 
            onClick={handleQuickView} 
            className="w-12 shrink-0 flex items-center justify-center bg-surface/90 dark:bg-black/80 backdrop-blur-md border border-line dark:border-white/20 text-ink dark:text-white rounded-xl hover:bg-black/10 dark:hover:bg-white/20 transition-colors shadow-lg"
          >
            <FiMaximize2 size={16} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={`p-5 ${viewMode === 'compact' ? 'p-4' : 'p-6'}`}>
        <div className="flex justify-between items-start mb-1">
          <p className="text-[#6C4DFF] text-xs font-bold uppercase tracking-wider">{product.brand}</p>
          <div className="flex items-center gap-1 text-xs">
            <FiStar className="text-[#D97706] dark:text-[#FFD166] fill-current" size={12} />
            <span className="font-bold text-ink dark:text-white">{product.rating}</span>
          </div>
        </div>
        <h3 className={`font-bold text-ink dark:text-white group-hover:text-[#6C4DFF] dark:group-hover:text-[#FFD166] transition-colors line-clamp-1 mb-2 ${viewMode === 'compact' ? 'text-base' : 'text-lg'}`}>
          {product.name}
        </h3>
        {viewMode !== 'compact' && (
          <p className="text-ink/60 dark:text-white/60 text-sm line-clamp-2 mb-4 h-10">
            {product.description}
          </p>
        )}
        <div className="flex items-end gap-2 mt-2">
          <span className={`font-extrabold text-ink dark:text-white ${viewMode === 'compact' ? 'text-lg' : 'text-xl'}`}>${product.price}</span>
          {product.oldPrice && <span className="text-sm text-ink/40 dark:text-white/40 line-through mb-[2px]">${product.oldPrice}</span>}
        </div>
      </div>
    </Link>
  );
}