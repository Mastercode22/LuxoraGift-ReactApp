import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiHeart, FiShoppingCart, FiStar, FiCheck } from "react-icons/fi";
import { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

export default function QuickViewModal({ product, onClose }) {
  if (!product) return null;

  const [activeImage, setActiveImage] = useState(product.image);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});
  const { addItem } = useCart();
  const { isWishlisted: checkWishlist, toggle: toggleWishlistContext } = useWishlist();

  const isWishlisted = checkWishlist(product.id);

  const handleOptionSelect = (optionName, choice) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [optionName]: choice,
    }));
  };

  const handleAddToCart = () => {
    addItem(
      {
        ...product,
        selectedOptions,
      },
      quantity
    );
    onClose();
  };

  const toggleWishlist = () => {
    toggleWishlistContext(product);
  };

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/75 dark:bg-black/90 backdrop-blur-md cursor-pointer"
        />

        {/* Modal Dialog Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          transition={{ type: "spring", damping: 26, stiffness: 320 }}
          className="relative w-full max-w-4xl max-h-[85vh] sm:max-h-[90vh] neumorphic-card border border-line dark:border-white/20 rounded-[28px] sm:rounded-[36px] overflow-hidden shadow-2xl flex flex-col text-ink dark:text-white z-10 my-auto"
        >
          {/* Prominent High-Z Close Button */}
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-[60] w-10 h-10 rounded-full bg-black/80 dark:bg-[#151525] text-white flex items-center justify-center border border-white/30 shadow-2xl hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <FiX size={20} className="stroke-[2.5]" />
          </button>

          {/* Scrollable Modal Body */}
          <div className="flex flex-col md:flex-row overflow-y-auto custom-scrollbar">
            {/* Gallery Side */}
            <div className="w-full md:w-1/2 p-5 sm:p-8 bg-black/5 dark:bg-black/30 flex flex-col gap-4">
              <div className="aspect-square rounded-2xl overflow-hidden bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 relative shadow-inner">
                <img src={activeImage} alt={product.name} className="w-full h-full object-cover" />
                {product.badge && (
                  <div className="absolute top-4 left-4 px-3.5 py-1 bg-black/80 backdrop-blur-md text-[#FFD166] text-xs font-extrabold tracking-wider uppercase rounded-full border border-white/20 shadow-lg">
                    {product.badge}
                  </div>
                )}
              </div>
              {product.gallery && (
                <div className="flex gap-3 overflow-x-auto pb-1 custom-scrollbar">
                  {[product.image, product.hoverImage, ...product.gallery].filter(Boolean).map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                        activeImage === img ? "border-[#6C4DFF] shadow-[0_0_15px_rgba(108,77,255,0.4)]" : "border-line dark:border-white/10 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details Side */}
            <div className="w-full md:w-1/2 p-5 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-[#6C4DFF] font-bold uppercase tracking-wider text-xs mb-1.5">{product.brand}</p>
                <h2 className="text-2xl sm:text-3xl font-serif italic text-ink dark:text-white mb-3 pr-10">{product.name}</h2>
                
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  <div className="flex items-center gap-1">
                    <FiStar className="text-[#D97706] dark:text-[#FFD166] fill-current" size={15} />
                    <span className="font-bold text-xs text-ink dark:text-white">{product.rating}</span>
                    <span className="text-ink/50 dark:text-white/50 text-xs">({product.reviews} Reviews)</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-line dark:bg-white/20" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-xs uppercase tracking-wider flex items-center gap-1">
                    <FiCheck /> {product.stock}
                  </span>
                </div>

                <div className="flex items-baseline gap-3 mb-4">
                  <span className="text-3xl font-extrabold text-ink dark:text-white">${product.price}</span>
                  {product.oldPrice && <span className="text-sm text-ink/40 dark:text-white/40 line-through">${product.oldPrice}</span>}
                </div>

                <p className="text-ink/70 dark:text-white/70 leading-relaxed text-xs sm:text-sm mb-6">{product.description}</p>
              </div>

              {/* Options */}
              {product.options &&
                product.options.map((option) => (
                  <div key={option.name} className="mb-5">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-ink dark:text-white text-xs uppercase tracking-wider">{option.name}</span>
                      <span className="text-ink/50 dark:text-white/50 text-xs">{selectedOptions[option.name] || "Select"}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {option.choices.map((choice) => {
                        const isSelected = selectedOptions[option.name] === choice;
                        return (
                          <button
                            key={choice}
                            onClick={() => handleOptionSelect(option.name, choice)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-all ${
                              isSelected
                                ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow-md"
                                : "bg-black/5 dark:bg-black/40 text-ink/70 dark:text-white/70 hover:text-ink dark:hover:text-white border border-line dark:border-white/10"
                            }`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

              {/* Actions */}
              <div className="flex items-center gap-3 pt-5 border-t border-line dark:border-white/10 mt-auto">
                <div className="flex items-center bg-black/5 dark:bg-black/40 rounded-xl border border-line dark:border-white/10 p-1">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-2.5 py-1 text-ink/70 dark:text-white/70 hover:text-ink dark:hover:text-white font-bold">
                    -
                  </button>
                  <span className="px-2.5 text-xs font-bold text-ink dark:text-white">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="px-2.5 py-1 text-ink/70 dark:text-white/70 hover:text-ink dark:hover:text-white font-bold">
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] via-[#A855F7] to-[#FFD166] text-white font-bold text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <FiShoppingCart size={15} /> Add To Bag
                </button>

                <button
                  onClick={toggleWishlist}
                  className={`p-3 rounded-xl border transition-all ${
                    isWishlisted
                      ? "bg-[#EC4899] text-white border-[#EC4899]"
                      : "bg-black/5 dark:bg-black/40 border-line dark:border-white/10 text-ink/70 dark:text-white/70 hover:text-ink dark:hover:text-white"
                  }`}
                >
                  <FiHeart size={16} className={isWishlisted ? "fill-current" : ""} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}