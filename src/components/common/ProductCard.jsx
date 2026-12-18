import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingBag, Store, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function ProductCard({ product, mode = 'featured' }) {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const id = product._id || product.id;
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

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="bg-white rounded-2xl border border-stone-200/90 overflow-hidden flex flex-col h-full shadow-[0_2px_10px_rgba(15,61,46,0.04)] hover:shadow-[0_14px_30px_-10px_rgba(15,61,46,0.14)] transition-shadow"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        <img
          src={
            product.image ||
            'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
          }
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-[#0F3D2E] shadow-sm">
            {product.category}
          </span>
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#D97706] text-white shadow-sm">
              -{computedDiscountPct}% OFF
            </span>
          )}
        </div>

        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm ${
            isOutOfStock
              ? 'bg-red-600 text-white'
              : stock <= 5
              ? 'bg-amber-100 text-amber-900'
              : 'bg-emerald-100 text-emerald-900'
          }`}
        >
          {availabilityLabel}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 text-xs text-[#57534E] font-medium mb-1.5">
          <Store className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
          <span className="truncate">{product.storeName || 'GreenBasket Market'}</span>
        </div>

        <h3 className="font-semibold text-base text-[#1C1917] leading-snug line-clamp-2 min-h-[2.75rem]">
          {product.name}
        </h3>

        <p className="text-xs text-[#57534E] mt-1">
          Unit: <span className="font-medium text-[#1C1917]">{product.unit || '1 kg'}</span>
        </p>

        <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-[#0F3D2E]">৳{finalPrice.toFixed(2)}</span>
              {hasDiscount && (
                <span className="text-xs text-stone-400 line-through">
                  ৳{regularPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          {mode === 'shop' ? (
            <Link
              to={`/products/${id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0F3D2E] text-white hover:bg-[#0B2E22] transition-colors shrink-0"
            >
              View Details
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                to={`/products/${id}`}
                className="px-2.5 py-2 rounded-xl text-xs font-semibold border border-stone-200 text-[#0F3D2E] hover:bg-stone-50 transition-colors"
              >
                Details
              </Link>
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => {
                  const ok = addToCart(product, 1);
                  if (!ok && !isAuthenticated) {
                    navigate('/login', { state: { from: location } });
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#0F3D2E] text-white hover:bg-[#0B2E22] disabled:bg-stone-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
