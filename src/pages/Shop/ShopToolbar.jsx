import { FiSearch, FiGrid, FiList, FiFilter, FiChevronDown } from "react-icons/fi";
import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function ShopToolbar({
  searchQuery = "",
  setSearchQuery,
  onSearchChange,
  viewMode = "grid",
  setViewMode,
  onViewModeChange,
  sortBy = "featured",
  setSortBy,
  onSortByChange,
  onOpenMobileDrawer,
  onOpenMobileFilters,
  totalCount,
  resultsCount
}) {
  const handleViewMode = (mode) => {
    if (setViewMode) setViewMode(mode);
    if (onViewModeChange) onViewModeChange(mode);
  };

  const handleSortBy = (sort) => {
    if (setSortBy) setSortBy(sort);
    if (onSortByChange) onSortByChange(sort);
  };

  const handleSearch = (val) => {
    if (setSearchQuery) setSearchQuery(val);
    if (onSearchChange) onSearchChange(val);
  };

  const handleMobileFilters = () => {
    if (onOpenMobileDrawer) onOpenMobileDrawer();
    if (onOpenMobileFilters) onOpenMobileFilters();
  };

  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef();

  const sortOptions = [
    { id: "featured", label: "Featured" },
    { id: "newest", label: "Newest First" },
    { id: "price-low", label: "Price: Low to High" },
    { id: "price-high", label: "Price: High to Low" },
    { id: "rating", label: "Highest Rated" },
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const count = totalCount !== undefined ? totalCount : resultsCount;

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-surface dark:bg-white/5 border border-line dark:border-white/10 p-4 rounded-2xl">
      {/* Search Bar */}
      <div className="relative w-full md:w-96">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/50 dark:text-white/50" size={18} />
        <input
          type="text"
          placeholder="Search products, brands, or categories..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full bg-white dark:bg-black/40 border border-line dark:border-white/10 rounded-xl pl-11 pr-4 py-2.5 text-xs text-ink dark:text-white placeholder:text-ink/40 dark:placeholder:text-white/40 focus:outline-none focus:border-[#6C4DFF] transition-colors"
        />
      </div>

      <div className="flex items-center gap-3">
        {/* Results Counter */}
        {count !== undefined && (
          <span className="text-xs font-bold text-ink/60 dark:text-white/60 hidden lg:inline">
            Showing {count} Products
          </span>
        )}

        {/* Mobile Filter Button */}
        <button
          onClick={handleMobileFilters}
          className="lg:hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-black/40 border border-line dark:border-white/10 rounded-xl text-xs font-bold text-ink dark:text-white"
        >
          <FiFilter size={16} /> Filters
        </button>

        {/* View Modes Toggle */}
        <div className="flex items-center p-1 bg-white dark:bg-black/40 border border-line dark:border-white/10 rounded-xl">
          <button
            type="button"
            onClick={() => handleViewMode("grid")}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === "grid"
                ? "bg-[#6C4DFF] text-white shadow-md"
                : "text-ink/40 dark:text-white/40 hover:text-ink dark:hover:text-white"
            }`}
            title="Grid View"
          >
            <FiGrid size={18} />
          </button>
          <button
            type="button"
            onClick={() => handleViewMode("list")}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === "list"
                ? "bg-[#6C4DFF] text-white shadow-md"
                : "text-ink/40 dark:text-white/40 hover:text-ink dark:hover:text-white"
            }`}
            title="List View"
          >
            <FiList size={18} />
          </button>
        </div>

        {/* Sort Dropdown */}
        <div className="relative" ref={sortRef}>
          <button
            type="button"
            onClick={() => setIsSortOpen(!isSortOpen)}
            className="flex items-center justify-between gap-3 w-44 px-4 py-2.5 bg-white dark:bg-black/40 border border-line dark:border-white/10 rounded-xl text-xs font-bold text-ink dark:text-white hover:border-[#6C4DFF] transition-colors shadow-sm"
          >
            <span className="truncate">
              {sortOptions.find((o) => o.id === sortBy)?.label || "Sort By"}
            </span>
            <FiChevronDown
              className={`transition-transform duration-300 ${
                isSortOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence>
            {isSortOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#141424] border border-line dark:border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
              >
                {sortOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      handleSortBy(option.id);
                      setIsSortOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors ${
                      sortBy === option.id
                        ? "bg-[#6C4DFF]/15 text-[#6C4DFF]"
                        : "text-ink dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}