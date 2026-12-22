import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import EmptyState from '../../components/common/EmptyState';
import ProductCard from '../../components/common/ProductCard';
import VerifiedReviewsSection from '../../components/products/VerifiedReviewsSection';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const isNonCustomer = Boolean(user?.role && user.role !== 'customer');

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liveRating, setLiveRating] = useState({ averageRating: 0, reviewCount: 0 });

  useEffect(() => {
    let mounted = true;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      setActiveImageIdx(0);
      setLightboxOpen(false);
      setQuantity(1);
      try {
        const { data } = await api.get(`/products/${id}`);
        if (!mounted) return;
        const loaded = data?.product || data?.data || data;
        setProduct(loaded);
        setLiveRating({
          averageRating: Number(loaded?.averageRating || 0),
          reviewCount: Number(loaded?.reviewCount || 0),
        });

        const categoryQuery = loaded?.category
          ? `&category=${encodeURIComponent(loaded.category)}`
          : '';
        const relRes = await api.get(`/products?exclude=${id}&limit=4${categoryQuery}`);
        if (!mounted) return;
        let related = relRes?.data?.products || [];
        if (related.length < 4) {
          const moreRes = await api.get(`/products?exclude=${id}&limit=4`);
          if (!mounted) return;
          const existingIds = new Set(related.map((p) => p._id));
          const extra = (moreRes?.data?.products || []).filter((p) => !existingIds.has(p._id));
          related = [...related, ...extra].slice(0, 4);
        }
        setRelatedProducts(related);
      } catch (err) {
        if (!mounted) return;
        setError(getErrorMessage(err, 'Could not load product details.'));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadProduct();
    return () => {
      mounted = false;
    };
  }, [id]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list = Array.isArray(product.images)
      ? product.images.map((img) => String(img || '').trim()).filter(Boolean)
      : [];
    if (list.length > 0) return list;
    if (product.image) return [product.image];
    return [];
  }, [product]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
      if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        setActiveImageIdx((prev) => (prev + 1) % galleryImages.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, galleryImages.length]);

  const handleSummaryChange = useCallback((summary) => {
    if (!summary) return;
    setLiveRating({
      averageRating: Number(summary.averageRating || 0),
      reviewCount: Number(summary.reviewCount || 0),
    });
  }, []);

  if (loading) {
    return (
      <div className="gb-container py-12 animate-pulse">
        <div className="h-5 w-32 bg-beige rounded mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-warm-card border border-sand-border rounded-3xl p-6 sm:p-10">
          <div className="lg:col-span-6 space-y-3">
            <div className="aspect-[4/3] bg-beige rounded-2xl" />
            <div className="grid grid-cols-3 gap-3">
              <div className="h-20 bg-beige rounded-xl" />
              <div className="h-20 bg-beige rounded-xl" />
              <div className="h-20 bg-beige rounded-xl" />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <div className="h-6 w-28 bg-beige rounded-full" />
            <div className="h-10 w-3/4 bg-beige rounded" />
            <div className="h-24 w-full bg-beige rounded" />
            <div className="h-12 w-48 bg-beige rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="gb-container py-16">
        <EmptyState
          type="products"
          title="Product not found"
          description={error || 'This grocery item could not be found or may have been removed.'}
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const regularPrice = Number(product.regularPrice ?? product.price ?? 0);
  const discountedPrice = Number(product.discountedPrice ?? 0);
  const discountPct = Number(product.discount ?? 0);

  let finalPrice = regularPrice;
  let computedDiscountPct = discountPct;

  if (discountedPrice > 0 && discountedPrice < regularPrice) {
    finalPrice = discountedPrice;
    computedDiscountPct = Math.round(((regularPrice - discountedPrice) / regularPrice) * 100);
  } else if (discountPct > 0 && discountPct < 100) {
    finalPrice = Number((regularPrice * (1 - discountPct / 100)).toFixed(2));
  }

  const hasDiscount = finalPrice < regularPrice && computedDiscountPct > 0;
  const savingsAmount = Math.max(0, Number((regularPrice - finalPrice).toFixed(2)));
  const stock = Number(product.stockQuantity ?? product.stock ?? 0);
  const isOutOfStock = stock <= 0 || product.availability === 'Out of Stock';
  const currentImage = galleryImages[activeImageIdx] || galleryImages[0] || product.image;

  const handleAdd = () => {
    addToCart(product, quantity);
  };

  const handleAddAndCheckout = () => {
    const added = addToCart(product, quantity);
    if (added) {
      navigate('/dashboard/customer/cart');
    }
  };

  const saved = isWishlisted(product._id || product.id);

  const handleToggleWishlist = async () => {
    await toggleWishlist(product);
  };

  return (
    <div className="gb-container py-10 space-y-10">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm font-semibold text-earthy hover:text-burnt transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </Link>
        <span className="text-xs font-medium text-muted">
          Shop / {product.category} / <span className="text-earthy font-semibold">{product.name}</span>
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-warm-card border border-sand-border rounded-3xl p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 shadow-[0_8px_30px_-12px_rgba(112,66,31,0.12)]"
      >
        {/* Multi-Image Gallery Showcase */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-beige/60 border border-sand-border group">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImage}
                src={currentImage}
                alt={`${product.name} view ${activeImageIdx + 1}`}
                initial={{ opacity: 0.35, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.22 }}
                onClick={() => setLightboxOpen(true)}
                className="w-full h-full object-cover cursor-zoom-in"
              />
            </AnimatePresence>

            {hasDiscount && (
              <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-bold bg-burnt text-white shadow">
                -{computedDiscountPct}% OFF
              </span>
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open full-screen image zoom"
              className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-warm-card/92 hover:bg-warm-card border border-sand-border text-xs font-semibold text-earthy shadow cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              Zoom
            </button>

            {galleryImages.length > 1 && (
              <>
                <span className="absolute top-4 right-4 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#2E241B]/70 text-cream backdrop-blur-xs">
                  {activeImageIdx + 1} / {galleryImages.length}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx(
                      (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                    )
                  }
                  aria-label="Previous product photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-warm-card/90 hover:bg-warm-card border border-sand-border text-earthy flex items-center justify-center shadow cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx((prev) => (prev + 1) % galleryImages.length)
                  }
                  aria-label="Next product photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-warm-card/90 hover:bg-warm-card border border-sand-border text-earthy flex items-center justify-center shadow cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-beige/40 ${
                    idx === activeImageIdx
                      ? 'border-earthy ring-2 ring-earthy/20 shadow-sm'
                      : 'border-sand-border opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Purchase Controls */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-beige/75 text-earthy border border-sand-border">
                {product.category}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isOutOfStock
                    ? 'bg-red-100 text-red-700'
                    : stock <= 5
                    ? 'bg-burnt-tint text-earthy border border-burnt/25'
                    : 'bg-olive-tint text-olive border border-olive/25'
                }`}
              >
                {isOutOfStock ? 'Out of Stock' : `${stock} in Stock`}
              </span>
              {hasDiscount && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-burnt-tint text-burnt border border-burnt/25">
                  Save ৳{savingsAmount.toFixed(0)}
                </span>
              )}
            </div>

            <div className="flex items-start justify-between gap-3">
              <h1 className="font-heading text-2xl sm:text-4xl font-bold text-earthy leading-tight">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label={saved ? 'Remove from Wishlist' : 'Save to Wishlist'}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  saved
                    ? 'bg-burnt-tint border-burnt/40 text-burnt'
                    : 'bg-cream border-sand-border text-earthy hover:border-burnt hover:text-burnt'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            {liveRating.reviewCount > 0 && (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-earthy">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-burnt-tint border border-burnt/25 text-burnt">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {liveRating.averageRating.toFixed(1)}
                </span>
                <span className="text-muted">
                  Based on {liveRating.reviewCount} verified buyer review
                  {liveRating.reviewCount === 1 ? '' : 's'}
                </span>
              </div>
            )}

            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-beige/45 border border-sand-border">
              <div className="w-10 h-10 rounded-xl bg-earthy text-warm-card flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-muted">Sold & Fulfilled by</p>
                <p className="text-sm font-bold text-ink">
                  {product.storeName || 'GreenBasket Partner Store'}
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {product.description ||
                'Fresh grocery product sourced directly from verified local partner stores with daily quality inspection.'}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl border border-sand-border bg-cream">
                <p className="text-xs text-muted">Pack Unit</p>
                <p className="text-base font-bold text-ink mt-1">{product.unit || '1 kg'}</p>
              </div>
              <div className="p-4 rounded-2xl border border-sand-border bg-cream">
                <p className="text-xs text-muted">Price</p>
                <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                  <span className="text-2xl font-bold text-earthy">৳{finalPrice.toFixed(2)}</span>
                  {hasDiscount && (
                    <span className="text-xs text-muted/70 line-through">
                      ৳{regularPrice.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-sand-border space-y-4">
            {isNonCustomer && (
              <div className="px-4 py-3 rounded-2xl bg-burnt-tint border border-burnt/30 text-xs font-medium text-earthy">
                You are signed in as{' '}
                <span className="font-bold uppercase">
                  {user?.role === 'manager' ? 'Store Manager' : user?.role}
                </span>
                . Only Customer accounts can add groceries to cart and place orders.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-sand-border rounded-xl bg-cream">
                <button
                  type="button"
                  disabled={quantity <= 1 || isOutOfStock || isNonCustomer}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-earthy hover:bg-beige/70 disabled:opacity-40 cursor-pointer rounded-l-xl"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-ink">{quantity}</span>
                <button
                  type="button"
                  disabled={quantity >= stock || isOutOfStock || isNonCustomer}
                  onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                  className="p-3 text-earthy hover:bg-beige/70 disabled:opacity-40 cursor-pointer rounded-r-xl"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock || isNonCustomer}
                onClick={handleAdd}
                className="gb-btn-primary flex-1 min-w-[175px]"
              >
                <ShoppingBag className="w-4 h-4" />
                {isOutOfStock
                  ? 'Out of Stock'
                  : isNonCustomer
                  ? 'Customer Account Only'
                  : 'Add to Cart'}
              </button>

              {!isOutOfStock && !isNonCustomer && (
                <button
                  type="button"
                  onClick={handleAddAndCheckout}
                  className="gb-btn-olive"
                >
                  Add & View Cart
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-5 text-xs text-muted pt-1">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-olive" />
                Quality Inspected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-olive" />
                Fast Local Delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-olive" />
                COD & Stripe Checkout
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Verified Customer Reviews */}
      <VerifiedReviewsSection productId={id} onSummaryChange={handleSummaryChange} />

      {/* Related Groceries */}
      {relatedProducts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.4 }}
          className="space-y-5"
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-olive">
                Fresh Picks For You
              </p>
              <h2 className="font-heading text-2xl font-bold text-earthy mt-0.5">
                Related Groceries
              </h2>
            </div>
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="text-xs font-semibold text-earthy hover:text-burnt transition-colors"
            >
              Browse {product.category}
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel._id || rel.id} product={rel} mode="featured" />
            ))}
          </div>
        </motion.section>
      )}

      {/* Image Zoom Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-[#1F1711]/90 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full space-y-3"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close zoom preview"
                className="absolute -top-12 right-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-warm-card text-earthy text-xs font-bold shadow cursor-pointer"
              >
                <X className="w-4 h-4" />
                Close
              </button>

              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-warm-card border border-sand-border shadow-2xl">
                <img
                  src={currentImage}
                  alt={product.name}
                  className="w-full h-full object-contain bg-[#2E241B]"
                />
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx(
                          (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-warm-card/90 text-earthy flex items-center justify-center shadow cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx((prev) => (prev + 1) % galleryImages.length)
                      }
                      aria-label="Next photo"
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-warm-card/90 text-earthy flex items-center justify-center shadow cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {galleryImages.length > 1 && (
                <div className="flex items-center justify-center gap-2.5">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-lb-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-16 h-12 rounded-xl overflow-hidden border-2 cursor-pointer ${
                        idx === activeImageIdx
                          ? 'border-burnt scale-105'
                          : 'border-warm-card/40 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
