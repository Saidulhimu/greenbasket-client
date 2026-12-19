import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import EmptyState from '../../components/common/EmptyState';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const isNonCustomer = Boolean(user?.role && user.role !== 'customer');

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/products/${id}`);
        if (!mounted) return;
        setProduct(data?.product || data?.data || data);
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

  if (loading) {
    return (
      <div className="gb-container py-12 animate-pulse">
        <div className="h-5 w-32 bg-beige rounded mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-warm-card border border-sand-border rounded-3xl p-6 sm:p-10">
          <div className="lg:col-span-6 aspect-[4/3] bg-beige rounded-2xl" />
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
  const stock = Number(product.stockQuantity ?? product.stock ?? 0);
  const isOutOfStock = stock <= 0 || product.availability === 'Out of Stock';

  const handleAdd = () => {
    addToCart(product, quantity);
  };

  const handleAddAndCheckout = () => {
    const added = addToCart(product, quantity);
    if (added) {
      navigate('/dashboard/customer/cart');
    }
  };

  return (
    <div className="gb-container py-10 space-y-6">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm font-semibold text-earthy hover:text-burnt"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Shop
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-warm-card border border-sand-border rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 shadow-xs"
      >
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-beige/60 border border-sand-border">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            {hasDiscount && (
              <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-bold bg-burnt text-white shadow">
                {computedDiscountPct}% Discount
              </span>
            )}
          </div>
        </div>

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
            </div>

            <h1 className="font-heading text-2xl sm:text-4xl font-bold text-earthy leading-tight">
              {product.name}
            </h1>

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
              <div className="p-3.5 rounded-2xl border border-sand-border bg-cream">
                <p className="text-xs text-muted">Pack Unit</p>
                <p className="text-sm font-bold text-ink mt-0.5">{product.unit || '1 kg'}</p>
              </div>
              <div className="p-3.5 rounded-2xl border border-sand-border bg-cream">
                <p className="text-xs text-muted">Pricing</p>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-xl font-bold text-earthy">৳{finalPrice.toFixed(2)}</span>
                  {hasDiscount && (
                    <span className="text-xs text-muted/70 line-through">
                      ৳{regularPrice.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-sand-border space-y-4">
            {isNonCustomer && (
              <div className="px-4 py-3 rounded-2xl bg-burnt-tint border border-burnt/30 text-xs font-medium text-earthy">
                You are signed in as{' '}
                <span className="font-bold uppercase">
                  {user?.role === 'manager' ? 'Store Manager' : user?.role}
                </span>
                . Only Customer accounts can add groceries to cart and place orders.
              </div>
            )}
            <div className="flex flex-wrap items-center gap-4">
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
                className="gb-btn-primary flex-1 min-w-[180px]"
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

            <div className="flex flex-wrap gap-5 text-xs text-muted">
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
    </div>
  );
}
