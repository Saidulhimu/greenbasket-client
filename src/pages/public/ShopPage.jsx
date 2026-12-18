import { useEffect, useState } from 'react';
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

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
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
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16A34A]">
            Fresh Marketplace
          </p>
          <h1 className="gb-section-heading text-3xl sm:text-4xl mt-1">Shop Groceries</h1>
          <p className="text-sm text-[#57534E] mt-1.5">
            Search, filter by category or availability, and compare prices across local stores.
          </p>
        </div>
        <p className="text-sm font-medium text-[#57534E]">
          Showing <span className="font-bold text-[#0F3D2E]">{products.length}</span> of{' '}
          <span className="font-bold text-[#0F3D2E]">{totalCount}</span> items
        </p>
      </motion.div>

      {/* Advanced Search & Filter Bar */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products, stores, or ingredients..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm font-medium focus:outline-none focus:border-[#0F3D2E]"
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
                  ? 'bg-[#D97706] text-white border-[#D97706]'
                  : 'bg-[#FAF9F6] text-[#1C1917] border-stone-200 hover:border-[#0F3D2E]'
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
                  ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                  : 'bg-[#FAF9F6] text-[#1C1917] border-stone-200 hover:border-[#0F3D2E]'
              }`}
            >
              In Stock Only
            </button>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] shrink-0 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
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
                  ? 'bg-[#0F3D2E] text-white'
                  : 'bg-[#FAF9F6] text-[#57534E] hover:bg-emerald-50 hover:text-[#0F3D2E] border border-stone-200'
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id || product.id} product={product} mode="shop" />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-sm font-semibold text-[#0F3D2E] disabled:opacity-40 hover:border-[#0F3D2E] cursor-pointer"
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
                        ? 'bg-[#0F3D2E] text-white'
                        : 'bg-white border border-stone-200 text-[#1C1917] hover:border-[#0F3D2E]'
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
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-sm font-semibold text-[#0F3D2E] disabled:opacity-40 hover:border-[#0F3D2E] cursor-pointer"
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
