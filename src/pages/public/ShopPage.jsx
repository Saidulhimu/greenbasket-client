import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, X } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { GROCERY_CATEGORIES } from '../../constants/catalog';
import ProductCard from '../../components/common/ProductCard';
import { ProductCardSkeleton } from '../../components/common/LoadingScreen';
import EmptyState from '../../components/common/EmptyState';

const ITEMS_PER_PAGE = 8;

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const initialDiscounted = searchParams.get('discounted') === 'true';
  const initialSort = searchParams.get('sort') || 'newest';
  const initialPage = Math.max(1, Number(searchParams.get('page') || 1));

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [discountedOnly, setDiscountedOnly] = useState(initialDiscounted);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(initialSort);
  const [page, setPage] = useState(initialPage);

  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const lastSyncedRef = useRef({ search: initialSearch, category: initialCategory });

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlCategory = searchParams.get('category') || 'All';
    if (urlSearch !== lastSyncedRef.current.search) {
      lastSyncedRef.current.search = urlSearch;
      setSearchInput(urlSearch);
      setDebouncedSearch(urlSearch);
      setPage(1);
    }
    if (urlCategory !== lastSyncedRef.current.category) {
      lastSyncedRef.current.category = urlCategory;
      setCategory(urlCategory);
      setPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    lastSyncedRef.current = { search: debouncedSearch, category };
    const params = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (category && category !== 'All') params.category = category;
    if (discountedOnly) params.discounted = 'true';
    if (sortBy !== 'newest') params.sort = sortBy;
    if (page > 1) params.page = String(page);
    setSearchParams(params, { replace: true });
  }, [debouncedSearch, category, discountedOnly, sortBy, page, setSearchParams]);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const query = new URLSearchParams();
        if (debouncedSearch) query.set('search', debouncedSearch);
        if (category && category !== 'All') query.set('category', category);
        if (discountedOnly) query.set('discounted', 'true');
        if (inStockOnly) query.set('inStock', 'true');
        if (sortBy) query.set('sort', sortBy);
        query.set('page', String(page));
        query.set('limit', String(ITEMS_PER_PAGE));

        const { data } = await api.get(`/products?${query.toString()}`);
        if (!active) return;

        const list = data?.products || data?.data || [];
        const total = Number(data?.total ?? list.length);
        const pages = Number(data?.totalPages ?? Math.max(1, Math.ceil(total / ITEMS_PER_PAGE)));

        setProducts(list);
        setTotalCount(total);
        setTotalPages(pages);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Unable to load shop products.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [debouncedSearch, category, discountedOnly, inStockOnly, sortBy, page]);

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setCategory('All');
    setDiscountedOnly(false);
    setInStockOnly(false);
    setSortBy('newest');
    setPage(1);
  };

  const hasActiveFilter =
    Boolean(debouncedSearch) || category !== 'All' || discountedOnly || inStockOnly;

  return (
    <div className="gb-container py-10 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-olive">
            Fresh Marketplace
          </p>
          <h1 className="gb-section-heading text-3xl sm:text-4xl mt-1">Shop Groceries</h1>
          <p className="text-sm text-muted mt-1.5">
            Search, filter by category or availability, and compare prices across local stores.
          </p>
        </div>
        <p className="text-sm font-medium text-muted">
          Showing <span className="font-bold text-earthy">{products.length}</span> of{' '}
          <span className="font-bold text-earthy">{totalCount}</span> items
        </p>
      </motion.div>

      {/* Advanced Search & Filter Bar */}
      <div className="bg-warm-card border border-sand-border rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products, stores, or ingredients..."
              className="gb-input pl-10 pr-9 py-2.5 text-sm"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              aria-label="Sort products"
              className="gb-input px-3.5 py-2.5 text-sm font-medium"
            >
              <option value="newest">Sort: Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount_desc">Biggest Discounts</option>
            </select>
          </div>

          <div className="md:col-span-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDiscountedOnly((v) => !v);
                setPage(1);
              }}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                discountedOnly
                  ? 'bg-burnt text-white border-burnt'
                  : 'bg-cream text-ink border-sand-border hover:border-earthy'
              }`}
            >
              On Discount
            </button>
            <button
              type="button"
              onClick={() => {
                setInStockOnly((v) => !v);
                setPage(1);
              }}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                inStockOnly
                  ? 'bg-olive text-warm-card border-olive'
                  : 'bg-cream text-ink border-sand-border hover:border-earthy'
              }`}
            >
              In Stock Only
            </button>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2.5 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted shrink-0 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-olive" />
            Category:
          </span>
          {GROCERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-earthy text-warm-card'
                  : 'bg-cream text-muted hover:bg-beige hover:text-earthy border border-sand-border'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          type="products"
          title="Unable to load shop"
          description={error}
          actionLabel="Try Again"
          onAction={() => setPage((p) => p)}
        />
      ) : products.length === 0 ? (
        <EmptyState
          type={hasActiveFilter ? 'search' : 'products'}
          title={hasActiveFilter ? 'No search results found' : 'No products available'}
          description={
            hasActiveFilter
              ? 'No grocery products matched your selected filters. Try adjusting your search or resetting filters.'
              : 'Partner stores have not listed products yet. Please check back shortly.'
          }
          actionLabel={hasActiveFilter ? 'Clear All Filters' : 'Back to Home'}
          onAction={hasActiveFilter ? resetFilters : undefined}
          actionTo={!hasActiveFilter ? '/' : undefined}
        />
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {products.map((product) => (
              <ProductCard key={product._id || product.id} product={product} mode="shop" />
            ))}
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-sand-border bg-warm-card text-sm font-semibold text-earthy disabled:opacity-40 hover:border-earthy cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`w-10 h-10 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                      page === pageNum
                        ? 'bg-earthy text-warm-card'
                        : 'bg-warm-card border border-sand-border text-ink hover:border-earthy'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-sand-border bg-warm-card text-sm font-semibold text-earthy disabled:opacity-40 hover:border-earthy cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
