import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Leaf,
  Search,
  ShieldCheck,
  ShoppingBag,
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

const STEP_ICONS = {
  '01': Search,
  '02': ShoppingBag,
  '03': CreditCard,
  '04': Truck,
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
            : featuredList
                .filter(
                  (p) =>
                    Number(p.discount || 0) > 0 ||
                    (p.discountedPrice > 0 && p.discountedPrice < (p.regularPrice || p.price))
                )
                .slice(0, 4)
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
        <div className="relative rounded-3xl overflow-hidden bg-[#0F3D2E] text-white min-h-[460px] lg:min-h-[520px] flex items-center shadow-xl border border-sand-border">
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
              <div className="absolute inset-0 bg-gradient-to-r from-[#09291E]/94 via-[#0F3D2E]/82 to-[#0F3D2E]/25" />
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
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#22C55E]/20 border border-[#A3E635]/40 text-xs font-semibold text-white shadow-xs backdrop-blur-xs">
                  <span>{currentSlide.eyebrow}</span>
                  <span className="w-1 h-1 rounded-full bg-[#A3E635]" />
                  <span className="text-[#A3E635] font-bold">{currentSlide.badge}</span>
                </div>

                <h1 className="font-heading text-3xl sm:text-5xl font-bold leading-[1.12] tracking-tight text-white">
                  {currentSlide.heading}
                </h1>

                <p className="text-base sm:text-lg text-[#EEF6EA]/95 leading-relaxed max-w-xl">
                  {currentSlide.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to={currentSlide.ctaLink}
                    className="gb-btn-accent px-6 py-3.5 text-sm shadow-lg"
                  >
                    {currentSlide.ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 bg-warm-card/15 hover:bg-warm-card/25 border border-beige/35 text-warm-card font-semibold px-5 py-3.5 rounded-xl transition-colors text-sm"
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
                    idx === slideIndex ? 'w-8 bg-burnt' : 'w-2.5 bg-beige/50 hover:bg-beige/85'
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
                className="w-9 h-9 rounded-xl bg-warm-card/15 hover:bg-warm-card/25 border border-beige/25 flex items-center justify-center text-warm-card transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
                className="w-9 h-9 rounded-xl bg-warm-card/15 hover:bg-warm-card/25 border border-beige/25 flex items-center justify-center text-warm-card transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Products (Dynamic) */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="gb-container"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-olive">
              Fresh Arrivals
            </p>
            <h2 className="gb-section-heading text-2xl sm:text-3xl mt-1">Featured Products</h2>
            <p className="text-sm text-muted mt-1.5">
              Hand-picked grocery essentials live from our verified partner stores.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-earthy hover:text-burnt transition-colors shrink-0"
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
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="gb-container"
      >
        <div className="bg-beige/70 border border-sand-border rounded-3xl p-6 sm:p-10 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-burnt">
                Limited-Time Harvest Savings
              </p>
              <h2 className="gb-section-heading text-2xl sm:text-3xl mt-1">Special Offers</h2>
              <p className="text-sm text-muted mt-1.5">
                Active store discounts updated directly from our marketplace catalog.
              </p>
            </div>
            <Link to="/shop?discounted=true" className="gb-btn-accent text-sm shrink-0">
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
                  <Link
                    key={product._id || product.id}
                    to={`/products/${product._id || product.id}`}
                    className="block h-full"
                  >
                    <motion.div
                      whileHover={{ y: -4 }}
                      className="group bg-warm-card rounded-2xl border border-sand-border hover:border-emerald/60 overflow-hidden flex flex-col h-full shadow-[0_3px_14px_rgba(15,61,46,0.06)] hover:shadow-[0_16px_32px_-12px_rgba(15,61,46,0.16)] transition-colors transition-shadow"
                    >
                      <div className="relative aspect-[4/3] bg-beige/60 overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-burnt text-white shadow-xs">
                          Save {pct}%
                        </span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <p className="text-xs text-muted font-medium truncate">
                          {product.storeName} · {product.unit}
                        </p>
                        <h3 className="font-semibold text-base text-ink group-hover:text-earthy transition-colors mt-1 line-clamp-2 min-h-[2.75rem]">
                          {product.name}
                        </h3>
                        <div className="mt-auto pt-3.5 border-t border-sand-border/70 space-y-3">
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-bold text-earthy">
                              ৳{discounted.toFixed(2)}
                            </span>
                            <span className="text-xs text-muted/70 line-through">
                              ৳{regular.toFixed(2)}
                            </span>
                          </div>
                          <span className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#16A34A] text-white group-hover:bg-primary transition-colors">
                            Shop Now
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </motion.section>

      {/* 4. Why Choose GreenBasket? */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="gb-container"
      >
        <div className="relative overflow-hidden rounded-3xl border border-sand-border bg-gradient-to-b from-beige/75 via-beige/40 to-warm-card p-6 sm:p-10 lg:p-12 shadow-[0_8px_32px_-12px_rgba(15,61,46,0.1)]">
          {/* Subtle Warm Nature Decorative Blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-olive/8 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-burnt/8 blur-3xl"
          />

          <div className="relative z-10 text-center max-w-2xl mx-auto mb-10 space-y-3">
            <motion.span
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-olive-tint border border-olive/25 text-[11px] font-bold uppercase tracking-[0.16em] text-olive"
            >
              <Leaf className="w-3.5 h-3.5" />
              The GreenBasket Promise
            </motion.span>
            <h2 className="gb-section-heading text-2xl sm:text-4xl">
              Why Choose GreenBasket?
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Built for households who value daily freshness and local grocery stores that value
              speed, clarity, and trust.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const Icon = BENEFIT_ICONS[item.key] || Leaf;
              const toneBadge =
                item.tone === 'burnt'
                  ? 'bg-burnt-tint text-burnt border-burnt/25 group-hover:bg-burnt group-hover:text-white'
                  : item.tone === 'earthy'
                  ? 'bg-beige text-earthy border-sand-border group-hover:bg-earthy group-hover:text-warm-card'
                  : 'bg-olive-tint text-olive border-olive/25 group-hover:bg-olive group-hover:text-warm-card';
              const topBar =
                item.tone === 'burnt'
                  ? 'bg-burnt'
                  : item.tone === 'earthy'
                  ? 'bg-earthy'
                  : 'bg-olive';
              const pillText =
                item.tone === 'burnt'
                  ? 'text-burnt bg-burnt-tint border-burnt/20'
                  : item.tone === 'earthy'
                  ? 'text-earthy bg-beige/70 border-sand-border'
                  : 'text-olive bg-olive-tint border-olive/20';

              return (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.08, ease: 'easeOut' }}
                  whileHover={{ y: -6 }}
                  className="group relative bg-warm-card border border-sand-border hover:border-emerald/60 rounded-2xl p-6 flex flex-col h-full shadow-[0_4px_18px_-6px_rgba(15,61,46,0.08)] hover:shadow-[0_20px_38px_-14px_rgba(15,61,46,0.16)] transition-colors transition-shadow overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 left-0 right-0 h-1 ${topBar} opacity-75 group-hover:opacity-100 transition-opacity`}
                  />

                  <div className="flex items-start justify-between gap-3 mb-5 pt-1">
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 ${toneBadge}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="font-heading text-lg font-bold text-sand-border group-hover:text-earthy/45 transition-colors select-none">
                      {item.step}
                    </span>
                  </div>

                  <h3 className="font-heading text-lg font-bold text-earthy group-hover:text-ink transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted mt-2.5 leading-relaxed flex-1">
                    {item.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-sand-border/75 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${pillText}`}
                    >
                      {item.badge}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted group-hover:text-earthy group-hover:translate-x-1 transition-all shrink-0" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 5. Additional Section 1: Shop by Grocery Category */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="gb-container"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-olive">
              Curated Aisles
            </p>
            <h2 className="gb-section-heading text-2xl sm:text-3xl mt-1">Shop by Category</h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-earthy hover:text-burnt"
          >
            View All Aisles
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORY_HIGHLIGHTS.map((cat, idx) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              whileHover={{ y: -4 }}
              className="h-full"
            >
              <Link
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group bg-warm-card border border-sand-border rounded-2xl overflow-hidden flex flex-col h-full hover:border-emerald transition-colors shadow-[0_3px_14px_rgba(15,61,46,0.06)] hover:shadow-[0_16px_32px_-12px_rgba(15,61,46,0.15)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-beige/60">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-base font-bold text-earthy">{cat.name}</h3>
                    <p className="text-xs text-muted mt-0.5">{cat.subtitle}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-earthy group-hover:translate-x-1 transition-transform shrink-0" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* 6. Additional Section 2: How GreenBasket Works & Store Partner CTA */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="gb-container"
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-warm-card via-warm-card to-beige/70 border border-sand-border rounded-3xl p-6 sm:p-10 lg:p-12 shadow-[0_8px_32px_-12px_rgba(15,61,46,0.1)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-olive/8 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-burnt/8 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-olive-tint border border-olive/25 text-[11px] font-bold uppercase tracking-[0.16em] text-olive">
                <Truck className="w-3.5 h-3.5" />
                Seamless Ordering Workflow
              </span>

              <div className="space-y-2.5">
                <h2 className="gb-section-heading text-2xl sm:text-4xl leading-tight">
                  How GreenBasket Works
                </h2>
                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  From exploring trusted local grocery stores to live order tracking, every step is
                  crafted for speed, clarity, and reliability.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                {[
                  'Compare fresh stock & store deals in seconds',
                  'Unlock free home delivery on orders ৳1,200+',
                  'Track live stages from Pending to Delivered',
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-ink"
                  >
                    <CheckCircle2 className="w-4 h-4 text-olive shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link to="/shop" className="gb-btn-primary text-sm px-6 py-3">
                  Start Shopping
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/register" className="gb-btn-olive text-sm px-5 py-3">
                  <Store className="w-4 h-4" />
                  Join as Store Manager
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
              {HOW_IT_WORKS_STEPS.map((item, idx) => {
                const StepIcon = STEP_ICONS[item.step] || ShoppingBag;
                const isAccent = idx % 2 === 1;

                return (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.38, delay: idx * 0.08, ease: 'easeOut' }}
                    whileHover={{ y: -5 }}
                    className="group relative bg-cream/90 hover:bg-warm-card border border-sand-border hover:border-emerald/60 rounded-2xl p-5 sm:p-6 flex flex-col h-full shadow-[0_3px_14px_rgba(15,61,46,0.05)] hover:shadow-[0_18px_34px_-14px_rgba(15,61,46,0.15)] transition-colors transition-shadow overflow-hidden"
                  >
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 ${
                          isAccent
                            ? 'bg-burnt-tint text-burnt border-burnt/25 group-hover:bg-burnt group-hover:text-white'
                            : 'bg-olive-tint text-olive border-olive/25 group-hover:bg-olive group-hover:text-warm-card'
                        }`}
                      >
                        <StepIcon className="w-5 h-5" />
                      </div>

                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold tracking-widest bg-beige text-earthy border border-sand-border">
                        STEP {item.step}
                      </span>
                    </div>

                    <h3 className="font-heading text-lg font-bold text-earthy group-hover:text-ink transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted mt-2 leading-relaxed flex-1">
                      {item.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-sand-border/70 flex items-center justify-between text-[11px] font-semibold text-olive">
                      <span>{idx < 3 ? `Next: Step 0${idx + 2}` : 'Fresh at Your Door'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
