import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function CartDrawer() {
  const { items, summary, drawerOpen, closeDrawer, updateQuantity, removeFromCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, closeDrawer]);

  const unlockedFreeDelivery = summary.subtotal > 0 && summary.freeDeliveryRemaining === 0;

  const handleGoTo = (path) => {
    closeDrawer();
    if (!isAuthenticated && path.startsWith('/dashboard/customer')) {
      navigate('/login', { state: { from: { pathname: path } } });
      return;
    }
    navigate(path);
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#0F3D2E]/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 290 }}
            aria-label="Quick Shopping Cart"
            className="relative z-10 w-full max-w-md bg-cream border-l border-sand-border h-full flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-warm-card border-b border-sand-border flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-earthy text-warm-card flex items-center justify-center">
                  <ShoppingBag className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-bold text-earthy leading-none">
                    Quick Basket
                  </h2>
                  <p className="text-xs text-muted mt-1">
                    {summary.totalQuantity} item{summary.totalQuantity === 1 ? '' : 's'} selected
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart drawer"
                className="p-2 rounded-xl border border-sand-border bg-cream hover:bg-beige/70 text-earthy cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Free Delivery Progress Bar */}
            <div className="px-5 py-3.5 bg-warm-card/85 border-b border-sand-border space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-earthy">
                  <Truck className="w-4 h-4 text-olive shrink-0" />
                  {summary.subtotal === 0
                    ? `Free delivery on orders ৳${summary.freeDeliveryThreshold}+`
                    : unlockedFreeDelivery
                    ? 'You unlocked FREE Home Delivery!'
                    : `Add ৳${summary.freeDeliveryRemaining.toFixed(0)} more for FREE delivery`}
                </span>
                <span className="font-bold text-olive">{summary.freeDeliveryProgress}%</span>
              </div>
              <div className="h-2 rounded-full bg-beige overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${summary.freeDeliveryProgress}%` }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    unlockedFreeDelivery ? 'bg-olive' : 'bg-burnt'
                  }`}
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4">
                  <div className="w-14 h-14 rounded-2xl bg-olive-tint text-olive border border-olive/20 flex items-center justify-center mb-3">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-earthy">
                    Your basket is empty
                  </h3>
                  <p className="text-xs text-muted mt-1.5 max-w-xs leading-relaxed">
                    Browse fresh vegetables, dairy, pantry staples, and local partner store offers.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleGoTo('/shop')}
                    className="gb-btn-primary text-xs mt-5"
                  >
                    Explore Shop
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.productId}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className="bg-warm-card border border-sand-border rounded-2xl p-3.5 flex gap-3 items-center shadow-xs"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-14 rounded-xl object-cover bg-beige/60 border border-sand-border shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink truncate">{item.name}</p>
                        <p className="text-[11px] text-muted inline-flex items-center gap-1 truncate">
                          <Store className="w-3 h-3 text-olive shrink-0" />
                          {item.storeName} · {item.unit}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-sand-border rounded-lg bg-cream">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 text-earthy hover:bg-beige/70 rounded-l-lg cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-bold text-ink">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 text-earthy hover:bg-beige/70 rounded-r-lg cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-earthy">
                              ৳{(Number(item.price) * item.quantity).toFixed(2)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId)}
                              aria-label={`Remove ${item.name}`}
                              className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer Totals & Actions */}
            {items.length > 0 && (
              <div className="p-5 bg-warm-card border-t border-sand-border space-y-3">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-muted">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-ink">
                      ৳{summary.subtotal.toFixed(2)}
                    </span>
                  </div>
                  {summary.discountSavings > 0 && (
                    <div className="flex justify-between text-olive font-semibold">
                      <span>Product Discounts Saved</span>
                      <span>-৳{summary.discountSavings.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted">
                    <span>Delivery Charge</span>
                    <span className="font-semibold text-ink">
                      {summary.deliveryCharge === 0 ? 'FREE' : `৳${summary.deliveryCharge.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-sand-border flex justify-between items-baseline">
                    <span className="text-sm font-bold text-ink">Estimated Total</span>
                    <span className="font-heading text-xl font-bold text-earthy">
                      ৳{summary.finalPayable.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleGoTo(
                        user?.role === 'customer' ? '/dashboard/customer/cart' : '/cart'
                      )
                    }
                    className="gb-btn-secondary text-xs py-2.5"
                  >
                    Full Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGoTo('/dashboard/customer/checkout')}
                    className="gb-btn-primary text-xs py-2.5"
                  >
                    Checkout
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
