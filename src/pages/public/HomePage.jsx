import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  ShieldCheck,
  Tag,
  Truck,
  Store,
} from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import {
  CATEGORY_HIGHLIGHTS,
  HERO_SLIDES,
  HOW_IT_WORKS_STEPS,
  WHY_CHOOSE_ITEMS,
} from '../../constants/catalog';
import ProductCard from '../../components/common/ProductCard';
import { ProductCardSkeleton } from '../../components/common/LoadingScreen';
import EmptyState from '../../components/common/EmptyState';

const BENEFIT_ICONS = {
  fresh: Leaf,
  affordable: Tag,
  delivery: Truck,
  payment: ShieldCheck,
};

export default function HomePage() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [offerProducts, setOfferProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadHomeCatalog = async () => {
      setLoading(true);
      setFetchError('');
      try {
        const [featuredRes, offersRes] = await Promise.all([
          api.get('/products?limit=8'),
          api.get('/products?discounted=true&limit=4'),
        ]);
        if (!mounted) return;
        const featuredList = featuredRes?.data?.products || featuredRes?.data?.data || [];
        const offerList = offersRes?.data?.products || offersRes?.data?.data || [];
        setFeaturedProducts(featuredList);
        setOfferProducts(
          offerList.length > 0
            ? offerList
            : featuredList.filter((p) => Number(p.discount || 0) > 0 || (p.discountedPrice > 0 && p.discountedPrice < (p.regularPrice || p.price))).slice(0, 4)
        );
      } catch (err) {
        if (!mounted) return;
        setFetchError(getErrorMessage(err, 'Unable to load grocery products right now.'));
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadHomeCatalog();
    return () => {
      mounted = false;
    };
  }, []);

  const currentSlide = HERO_SLIDES[slideIndex];

  return (
    <div className="space-y-20 pb-6">
      {/* 1. Hero Section with 3 Grocery-Themed Sliders */}
      <section className="gb-container pt-6">
        <div className="relative rounded-3xl overflow-hidden bg-[#0F3D2E] text-white min-h-[460px] lg:min-h-[520px] flex items-center shadow-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="absolute inset-0"
            >
              <img
                src={currentSlide.image}
                alt={currentSlide.heading}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0F3D2E]/95 via-[#0F3D2E]/80 to-[#0F3D2E]/35" />
            </motion.div>
          </AnimatePresence>

          <div className="relative z-10 w-full px-6 sm:px-12 lg:px-16 py-14 max-w-3xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4 }}
                className="space-y-5"
              >
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-emerald-200">
                  <span>{currentSlide.eyebrow}</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-300" />
                  <span className="text-white">{currentSlide.badge}</span>
                </div>

                <h1 className="font-heading text-3xl sm:text-5xl font-bold leading-[1.12] tracking-tight text-white">
                  {currentSlide.heading}
                </h1>

                <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-xl">
                  {currentSlide.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to={currentSlide.ctaLink}
                    className="inline-flex items-center gap-2 bg-[#16A34A] hover:bg-emerald-500 text-white font-semibold px-6 py-3.5 rounded-xl transition-all shadow-lg"
                  >
                    {currentSlide.ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold px-5 py-3.5 rounded-xl transition-colors"
                  >
                    Open a Store Account
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slider Controls */}
          <div className="absolute bottom-6 left-6 sm:left-12 lg:left-16 right-6 z-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === slideIndex ? 'w-8 bg-[#4ADE80]' : 'w-2.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                aria-label="Previous slide"
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Products (Dynamic) */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
        className="gb-container"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16A34A]">
              Fresh Arrivals
            </p>
            <h2 className="gb-section-heading text-2xl sm:text-3xl mt-1">Featured Products</h2>
            <p className="text-sm text-[#57534E] mt-1.5">
              Hand-picked grocery essentials live from our verified partner stores.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F3D2E] hover:text-[#16A34A] transition-colors shrink-0"
          >
            Explore All Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : fetchError ? (
          <EmptyState
            type="products"
            title="Could not load products"
            description={fetchError}
            actionLabel="Go to Shop"
            actionTo="/shop"
          />
        ) : featuredProducts.length === 0 ? (
          <EmptyState
            type="products"
            title="No featured products yet"
            description="Store managers are stocking up new groceries. Check the Shop page for updates."
            actionLabel="Browse Shop"
            actionTo="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id || product.id} product={product} mode="featured" />
            ))}
          </div>
        )}
      </motion.section>

      {/* 3. Special Offers */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
        className="gb-container"
      >
        <div className="bg-gradient-to-br from-emerald-50 via-[#FAF9F6] to-amber-50/70 border border-stone-200/80 rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D97706]">
                Limited-Time Markdowns
              </p>
              <h2 className="gb-section-heading text-2xl sm:text-3xl mt-1">Special Offers</h2>
              <p className="text-sm text-[#57534E] mt-1.5">
                Active store discounts updated directly from our marketplace catalog.
              </p>
            </div>
            <Link to="/shop?discounted=true" className="gb-btn-primary text-sm shrink-0">
              Shop Offers
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : offerProducts.length === 0 ? (
            <EmptyState
              type="products"
              title="No active discounts right now"
              description="Browse our full catalog for everyday low-priced grocery essentials."
              actionLabel="Shop Now"
              actionTo="/shop"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {offerProducts.map((product) => {
                const regular = Number(product.regularPrice ?? product.price ?? 0);
                const discounted =
                  product.discountedPrice && product.discountedPrice < regular
                    ? Number(product.discountedPrice)
                    : Number((regular * (1 - Number(product.discount || 0) / 100)).toFixed(2));
                const pct =
                  Number(product.discount) ||
                  (regular > 0 ? Math.round(((regular - discounted) / regular) * 100) : 0);

                return (
                  <motion.div
                    key={product._id || product.id}
                    whileHover={{ y: -4 }}
                    className="bg-white rounded-2xl border border-amber-200/80 overflow-hidden flex flex-col h-full shadow-sm"
                  >
                    <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-[#D97706] text-white">
                        Save {pct}%
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <p className="text-xs text-[#57534E] font-medium truncate">
                        {product.storeName} · {product.unit}
                      </p>
                      <h3 className="font-semibold text-base text-[#1C1917] mt-1 line-clamp-2 min-h-[2.75rem]">
                        {product.name}
                      </h3>
                      <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-lg font-bold text-[#0F3D2E]">
                            ৳{discounted.toFixed(2)}
                          </span>
                          <span className="ml-2 text-xs text-stone-400 line-through">
                            ৳{regular.toFixed(2)}
                          </span>
                        </div>
                        <Link
                          to={`/products/${product._id || product.id}`}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0F3D2E] text-white hover:bg-[#0B2E22] transition-colors"
                        >
                          Shop Now
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </motion.section>

      {/* 4. Why Choose GreenBasket? */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="gb-container"
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16A34A]">
            The GreenBasket Promise
          </p>
          <h2 className="gb-section-heading text-2xl sm:text-3xl mt-1">
            Why Choose GreenBasket?
          </h2>
          <p className="text-sm text-[#57534E] mt-2">
            Built for households who value freshness and local grocery stores that value efficiency.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_CHOOSE_ITEMS.map((item) => {
            const Icon = BENEFIT_ICONS[item.key] || Leaf;
            return (
              <motion.div
                key={item.key}
                whileHover={{ y: -4 }}
                className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col h-full shadow-xs"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#0F3D2E] flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-lg font-bold text-[#0F3D2E]">{item.title}</h3>
                <p className="text-sm text-[#57534E] mt-2 leading-relaxed">{item.description}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* 5. Additional Section 1: Shop by Grocery Category */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="gb-container"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16A34A]">
              Curated Aisles
            </p>
            <h2 className="gb-section-heading text-2xl sm:text-3xl mt-1">Shop by Category</h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#16A34A]"
          >
            View All Aisles
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORY_HIGHLIGHTS.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col h-full hover:border-[#0F3D2E] transition-colors"
            >
              <div className="aspect-[4/3] overflow-hidden bg-stone-100">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading text-base font-bold text-[#0F3D2E]">{cat.name}</h3>
                  <p className="text-xs text-[#57534E] mt-0.5">{cat.subtitle}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#0F3D2E] group-hover:translate-x-1 transition-transform shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* 6. Additional Section 2: How GreenBasket Works & Store Partner CTA */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="gb-container"
      >
        <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16A34A]">
                Seamless Ordering Workflow
              </p>
              <h2 className="gb-section-heading text-2xl sm:text-3xl">
                How GreenBasket Works
              </h2>
              <p className="text-sm text-[#57534E] leading-relaxed">
                From exploring trusted local grocery stores to live order tracking, every step is
                designed for speed, clarity, and reliability.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link to="/shop" className="gb-btn-primary text-sm">
                  Start Shopping
                </Link>
                <Link to="/register" className="gb-btn-secondary text-sm">
                  <Store className="w-4 h-4" />
                  Join as Store Manager
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-5 rounded-2xl bg-[#FAF9F6] border border-stone-200/80 flex flex-col h-full"
                >
                  <span className="text-xs font-bold text-[#16A34A] tracking-widest">
                    STEP {item.step}
                  </span>
                  <h3 className="font-heading text-base font-bold text-[#0F3D2E] mt-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
