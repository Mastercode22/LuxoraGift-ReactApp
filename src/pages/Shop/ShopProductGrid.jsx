import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiRefreshCw } from "react-icons/fi";
import ShopProductCard from "./ShopProductCard";

export default function ShopProductGrid({
  products,
  viewMode,
  onQuickView,
  onResetFilters
}) {
  if (!products || products.length === 0) {
    return (
      <div className="py-20 text-center bg-surface dark:bg-white/5 rounded-3xl border border-line dark:border-white/10 p-8">
        <div className="w-16 h-16 bg-[#6C4DFF]/15 text-[#6C4DFF] rounded-full flex items-center justify-center mx-auto mb-4">
          <FiSearch size={28} />
        </div>
        <h3 className="text-xl font-extrabold text-ink dark:text-white mb-2">
          No Products Found
        </h3>
        <p className="text-ink/60 dark:text-white/60 max-w-md mx-auto text-xs mb-6">
          We couldn't find any products matching your current search or filter criteria.
        </p>
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#6C4DFF] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-opacity"
          >
            <FiRefreshCw size={14} /> Reset All Filters
          </button>
        )}
      </div>
    );
  }

  const getGridClass = () => {
    switch (viewMode) {
      case "compact":
        return "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4";
      case "list":
        return "flex flex-col gap-4";
      case "grid":
      default:
        return "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6";
    }
  };

  return (
    <div className={getGridClass()}>
      <AnimatePresence mode="popLayout">
        {products.map((product, idx) => (
          <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3, delay: (idx % 12) * 0.05 }}
            key={`${product.id}-${viewMode}`}
          >
            <ShopProductCard
              product={product}
              viewMode={viewMode}
              onQuickView={onQuickView}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}