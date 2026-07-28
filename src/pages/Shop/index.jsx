import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Container from "../../components/ui/Container";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { fetchProducts } from "../../services/productService";

import ShopHero from "./ShopHero";
import ShopToolbar from "./ShopToolbar";
import ShopFilters from "./ShopFilters";
import ShopProductGrid from "./ShopProductGrid";
import QuickViewModal from "./QuickViewModal";

const ITEMS_PER_PAGE = 24;

export default function Shop() {
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get("category") || searchParams.get("cat");

  const [liveProducts, setLiveProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Persistence via Local Storage
  const [viewMode, setViewMode] = useLocalStorage("luxora_view_mode", "grid");
  const [filters, setFilters] = useLocalStorage("luxora_filters", {
    categories: [],
    brands: [],
    priceRange: [0, 5000],
    badges: []
  });
  const [sortBy, setSortBy] = useLocalStorage("luxora_sort", "featured");

  // Sync category from URL search param if present
  useEffect(() => {
    if (categoryParam) {
      setFilters(prev => ({
        ...prev,
        categories: [categoryParam]
      }));
    }
  }, [categoryParam, setFilters]);

  // Ephemeral State
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadProducts = () => {
      fetchProducts({ limit: 200 })
        .then((data) => {
          if (isMounted && data && data.length > 0) {
            setLiveProducts(data);
          }
        })
        .catch(() => {
            setLiveProducts([]);
        });
    };

    loadProducts();

    window.addEventListener("luxora_products_updated", loadProducts);
    return () => {
      isMounted = false;
      window.removeEventListener("luxora_products_updated", loadProducts);
    };
  }, []);

  // Scroll to top when filters change heavily
  useEffect(() => {
    setVisibleCount(ITEMS_PER_PAGE);
  }, [filters, searchQuery, sortBy]);

  // Derived state (Filtering & Sorting)
  const filteredProducts = useMemo(() => {
    let result = [...liveProducts];

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    // Categories
    if (filters?.categories && filters.categories.length > 0) {
      result = result.filter((p) =>
        filters.categories.some(
          (cat) => cat.toLowerCase() === p.category?.toLowerCase()
        )
      );
    }

    // Brands
    if (filters?.brands && filters.brands.length > 0) {
      result = result.filter((p) =>
        filters.brands.some(
          (b) => b.toLowerCase() === p.brand?.toLowerCase()
        )
      );
    }

    // Price Range Safe Check
    const minP = Array.isArray(filters?.priceRange) ? filters.priceRange[0] : 0;
    const maxP = Array.isArray(filters?.priceRange) ? filters.priceRange[1] : 100000;
    if (minP > 0 || maxP < 100000) {
      result = result.filter((p) => p.price >= minP && p.price <= maxP);
    }

    // Badges
    if (filters?.badges && filters.badges.length > 0) {
      result = result.filter((p) => {
        if (!p.badge) return false;
        return filters.badges.some((b) =>
          p.badge.toLowerCase().includes(b.toLowerCase())
        );
      });
    }

    // Sorting
    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        result.sort((a, b) => (b.isNew ? 1 : -1));
        break;
      default:
        // Featured
        break;
    }

    return result;
  }, [liveProducts, searchQuery, filters, sortBy]);

  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  const handleResetFilters = () => {
    setFilters({
      categories: [],
      brands: [],
      priceRange: [0, 5000],
      badges: []
    });
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-body text-ink transition-colors duration-300">
      <ShopHero />

      <Container className="py-8 space-y-6">
        {/* Toolbar Controls */}
        <ShopToolbar
          totalCount={filteredProducts.length}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onOpenMobileFilters={() => setMobileDrawerOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Main Grid & Filters Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Desktop Filters Sidebar */}
          <div className="hidden lg:block sticky top-24">
            <ShopFilters
              filters={filters}
              setFilters={setFilters}
              products={liveProducts}
              onReset={handleResetFilters}
            />
          </div>

          {/* Product Grid Area */}
          <div className="lg:col-span-3 space-y-8">
            <ShopProductGrid
              products={displayedProducts}
              viewMode={viewMode}
              loading={loading}
              onResetFilters={handleResetFilters}
              onQuickView={(product) => setQuickViewProduct(product)}
            />

            {/* Load More Button */}
            {visibleCount < filteredProducts.length && (
              <div className="flex justify-center pt-6">
                <button
                  onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                  className="px-8 py-3.5 rounded-full bg-surface dark:bg-surface-dark border border-line dark:border-white/10 font-bold text-xs uppercase tracking-wider text-ink dark:text-white hover:border-primary transition-all shadow-md"
                >
                  Load More Products ({filteredProducts.length - visibleCount} Remaining)
                </button>
              </div>
            )}
          </div>
        </div>
      </Container>

      {/* Mobile Filters Drawer */}
      <ShopFilters
        isMobileDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        filters={filters}
        setFilters={setFilters}
        products={liveProducts}
        onReset={handleResetFilters}
      />

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
}