import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star, Store, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';

export default function ProductCard({ product, mode = 'featured' }) {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const id = product._id || product.id;
  const saved = isWishlisted(id);
  const detailsPath = `/products/${id}`;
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
  const stock = Number(product.stockQuantity ?? product.stock ?? 0);
  const isOutOfStock = stock <= 0 || product.availability === 'Out of Stock';
  const availabilityLabel = isOutOfStock
    ? 'Out of Stock'
    : stock <= 5
    ? 'Low Stock'
    : 'In Stock';

  const handleCardOpen = () => {
    navigate(detailsPath);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    const ok = addToCart(product, 1);
    if (!ok && !isAuthenticated) {
      navigate('/login', { state: { from: location } });
    }
  };

  const handleToggleWishlist = async (e) => {
    e.stopPropagation();
    const res = await toggleWishlist(product);
    if (res?.requiresAuth) {
      navigate('/login', { state: { from: location } });
    }
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onClick={handleCardOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardOpen();
        }
      }}
      tabIndex={0}
      role="link"
      aria-label={`View details for ${product.name}`}
      className="group bg-surface rounded-2xl border border-border overflow-hidden flex flex-col h-full shadow-[0_3px_14px_rgba(15,61,46,0.06)] hover:shadow-[0_16px_32px_-12px_rgba(15,61,46,0.16)] hover:border-emerald/60 transition-colors transition-shadow cursor-pointer"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige/60">
        <img
          src={
            product.image ||
            'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
          }
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 max-w-[65%]">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-warm-card/95 text-earthy border border-sand-border shadow-xs">
            {product.category}
          </span>
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-burnt text-white shadow-xs">
              -{computedDiscountPct}% OFF
            </span>
          )}
        </div>

        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-xs ${
            isOutOfStock
              ? 'bg-red-700 text-white'
              : stock <= 5
              ? 'bg-burnt-tint text-earthy border border-burnt/30'
              : 'bg-olive-tint text-olive border border-olive/25'
          }`}
        >
          {availabilityLabel}
        </span>

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute bottom-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center shadow-sm transition-all cursor-pointer ${
            saved
              ? 'bg-burnt text-white border-burnt'
              : 'bg-warm-card/92 text-earthy border-sand-border hover:border-burnt hover:text-burnt'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-muted font-medium mb-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <Store className="w-3.5 h-3.5 text-olive shrink-0" />
            <span className="truncate">{product.storeName || 'GreenBasket Market'}</span>
          </div>
          {Number(product.reviewCount || 0) > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-earthy shrink-0">
              <Star className="w-3.5 h-3.5 text-burnt fill-current" />
              {Number(product.averageRating || 0).toFixed(1)}
              <span className="text-muted font-normal">({product.reviewCount})</span>
            </span>
          )}
        </div>

        <h3 className="font-semibold text-base text-ink group-hover:text-earthy transition-colors leading-snug line-clamp-2 min-h-[2.75rem]">
          {product.name}
        </h3>

        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted">
          <span>
            Unit: <span className="font-semibold text-ink">{product.unit || '1 kg'}</span>
          </span>
          <span className="text-[11px] font-semibold text-olive group-hover:underline">
            View details
          </span>
        </div>

        <div className="mt-auto pt-3.5 border-t border-sand-border/80 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-lg font-bold text-earthy">৳{finalPrice.toFixed(2)}</span>
              {hasDiscount && (
                <span className="text-xs text-muted/70 line-through">
                  ৳{regularPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          {mode === 'shop' ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCardOpen();
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-[#16A34A] transition-colors cursor-pointer"
            >
              View Details
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#16A34A] text-white hover:bg-primary disabled:bg-beige disabled:text-muted disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
