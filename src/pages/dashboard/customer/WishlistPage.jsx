import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star, Store, Trash2 } from 'lucide-react';
import { useWishlist } from '../../../context/WishlistContext';
import { useCart } from '../../../context/CartContext';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

export default function WishlistPage() {
  const { wishlistProducts, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (loading) return <DashboardSkeleton />;

  if (wishlistProducts.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          type="products"
          title="Your Wishlist is empty"
          description="Tap the heart icon on any grocery item to save your favorites for quick weekly reordering."
          actionLabel="Explore Fresh Groceries"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-warm-card border border-sand-border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-burnt-tint border border-burnt/25 text-burnt flex items-center justify-center">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-earthy">
              My Saved Groceries
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {wishlistProducts.length} favorite item{wishlistProducts.length === 1 ? '' : 's'} saved across partner stores.
            </p>
          </div>
        </div>
        <Link to="/shop" className="gb-btn-secondary text-xs py-2 px-4">
          Continue Browsing
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {wishlistProducts.map((product) => {
          const id = product._id || product.id;
          const regularPrice = Number(product.regularPrice ?? product.price ?? 0);
          const discountedPrice = Number(product.discountedPrice ?? 0);
          const finalPrice =
            discountedPrice > 0 && discountedPrice < regularPrice ? discountedPrice : regularPrice;
          const hasDiscount = finalPrice < regularPrice;
          const stock = Number(product.stockQuantity ?? 0);
          const isOutOfStock = stock <= 0 || product.availability === 'Out of Stock';

          return (
            <motion.article
              key={id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-warm-card border border-sand-border rounded-2xl overflow-hidden flex flex-col shadow-[0_3px_14px_rgba(112,66,31,0.06)]"
            >
              <Link to={`/products/${id}`} className="relative aspect-[4/3] bg-beige/60 overflow-hidden block">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span
                  className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    isOutOfStock
                      ? 'bg-red-700 text-white'
                      : stock <= 5
                      ? 'bg-burnt-tint text-earthy border border-burnt/30'
                      : 'bg-olive-tint text-olive border border-olive/25'
                  }`}
                >
                  {isOutOfStock ? 'Out of Stock' : 'In Stock'}
                </span>
              </Link>

              <div className="p-4 flex-1 flex flex-col">
                <p className="inline-flex items-center gap-1.5 text-xs text-muted font-medium">
                  <Store className="w-3.5 h-3.5 text-olive" />
                  <span className="truncate">{product.storeName}</span>
                </p>

                <Link
                  to={`/products/${id}`}
                  className="font-semibold text-base text-ink hover:text-earthy mt-1 line-clamp-2 min-h-[2.75rem]"
                >
                  {product.name}
                </Link>

                <div className="mt-1 flex items-center justify-between text-xs text-muted">
                  <span>Unit: {product.unit}</span>
                  {Number(product.reviewCount || 0) > 0 && (
                    <span className="inline-flex items-center gap-1 font-semibold text-earthy">
                      <Star className="w-3.5 h-3.5 text-burnt fill-current" />
                      {Number(product.averageRating || 0).toFixed(1)}
                    </span>
                  )}
                </div>

                <div className="mt-auto pt-3.5 border-t border-sand-border space-y-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold text-earthy">
                      ৳{finalPrice.toFixed(2)}
                    </span>
                    {hasDiscount && (
                      <span className="text-xs text-muted/70 line-through">
                        ৳{regularPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => addToCart(product, 1)}
                      className="gb-btn-primary flex-1 py-2 text-xs"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(id)}
                      aria-label={`Remove ${product.name} from Wishlist`}
                      className="p-2.5 rounded-xl border border-sand-border bg-cream text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
