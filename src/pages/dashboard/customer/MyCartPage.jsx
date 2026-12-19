import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, Store } from 'lucide-react';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import EmptyState from '../../../components/common/EmptyState';

export default function MyCartPage() {
  const { items, summary, updateQuantity, removeFromCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          type="cart"
          title="Your shopping cart is empty"
          description="Explore our partner grocery stores and add fresh produce, dairy, or pantry staples to your basket."
          actionLabel="Explore Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/dashboard/customer/checkout' } } });
      return;
    }
    navigate('/dashboard/customer/checkout');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-earthy">
            My Shopping Cart ({summary.totalQuantity} items)
          </h2>
          <Link to="/shop" className="text-xs font-semibold text-olive hover:underline">
            Continue Shopping
          </Link>
        </div>

        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.productId}
              className="bg-warm-card border border-sand-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-16 rounded-xl object-cover bg-beige/60 border border-sand-border shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-semibold text-base text-ink truncate">{item.name}</h3>
                  <p className="inline-flex items-center gap-1 text-xs text-muted mt-0.5">
                    <Store className="w-3.5 h-3.5 text-olive" />
                    {item.storeName} · {item.unit}
                  </p>
                  <p className="text-sm font-bold text-earthy mt-1">
                    ৳{Number(item.price).toFixed(2)} each
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="inline-flex items-center border border-sand-border rounded-xl bg-cream">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-earthy hover:bg-beige/70 rounded-l-xl cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3.5 text-sm font-bold text-ink">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="p-2.5 text-earthy hover:bg-beige/70 rounded-r-xl cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-20">
                  <p className="text-xs text-muted">Line Total</p>
                  <p className="font-bold text-earthy">
                    ৳{(Number(item.price) * item.quantity).toFixed(2)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId)}
                  aria-label="Remove item"
                  className="p-2 rounded-xl text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Summary */}
      <aside className="lg:col-span-4 bg-warm-card border border-sand-border rounded-3xl p-6 space-y-4 shadow-xs sticky top-24">
        <h3 className="font-heading text-xl font-bold text-earthy">Cart Summary</h3>

        <div className="space-y-2.5 text-sm border-b border-sand-border pb-4">
          <div className="flex justify-between text-muted">
            <span>Total Quantity</span>
            <span className="font-semibold text-ink">{summary.totalQuantity} items</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span className="font-semibold text-ink">৳{summary.subtotal.toFixed(2)}</span>
          </div>
          {summary.discountSavings > 0 && (
            <div className="flex justify-between text-olive font-medium">
              <span>Product Savings</span>
              <span className="font-semibold">-৳{summary.discountSavings.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-muted">
            <span>Delivery Charge</span>
            <span className="font-semibold text-ink">
              {summary.deliveryCharge === 0 ? 'FREE' : `৳${summary.deliveryCharge.toFixed(2)}`}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-ink">Total Payable</span>
          <span className="font-heading text-2xl font-bold text-earthy">
            ৳{summary.finalPayable.toFixed(2)}
          </span>
        </div>

        <p className="text-xs text-muted">
          Free home delivery on orders of ৳1,200 or more.
        </p>

        <button type="button" onClick={handleCheckout} className="gb-btn-primary w-full">
          Proceed to Checkout
          <ArrowRight className="w-4 h-4" />
        </button>
      </aside>
    </div>
  );
}
