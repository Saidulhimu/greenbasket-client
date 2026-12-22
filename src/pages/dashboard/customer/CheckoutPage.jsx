import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  CreditCard,
  Truck,
  MapPin,
  Phone,
  User,
  Lock,
  Ticket,
  CheckCircle2,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';
import EmptyState from '../../../components/common/EmptyState';
import { ButtonSpinner } from '../../../components/common/LoadingScreen';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, summary, clearCart } = useCart();
  const navigate = useNavigate();

  const fixedCustomerName = user?.name || 'Customer';

  const [delivery, setDelivery] = useState({
    contactNumber: user?.phone || '',
    deliveryAddress: user?.address || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [submitting, setSubmitting] = useState(false);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState([]);

  useEffect(() => {
    setDelivery((prev) => ({
      contactNumber: prev.contactNumber || user?.phone || '',
      deliveryAddress: prev.deliveryAddress || user?.address || '',
    }));
  }, [user]);

  useEffect(() => {
    let active = true;
    api
      .get('/orders/active-coupons')
      .then(({ data }) => {
        if (active && Array.isArray(data?.coupons)) {
          setAvailableCoupons(data.coupons);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Re-validate coupon if subtotal changes
  useEffect(() => {
    if (!appliedCoupon?.code || summary.subtotal === 0) return;
    api
      .post('/orders/validate-coupon', {
        code: appliedCoupon.code,
        subtotal: summary.subtotal,
      })
      .then(({ data }) => {
        setAppliedCoupon(data);
      })
      .catch(() => {
        setAppliedCoupon(null);
      });
  }, [summary.subtotal, appliedCoupon?.code]);

  const applyCouponCode = async (rawCode) => {
    const clean = String(rawCode || couponInput).trim().toUpperCase();
    if (!clean) {
      toast.error('Please enter a promo coupon code.');
      return;
    }

    setApplyingCoupon(true);
    try {
      const { data } = await api.post('/orders/validate-coupon', {
        code: clean,
        subtotal: summary.subtotal,
      });
      setAppliedCoupon(data);
      setCouponInput(data.code);
      toast.success(`Coupon "${data.code}" applied! You save ৳${data.discountAmount.toFixed(2)}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid coupon code.'));
    } finally {
      setApplyingCoupon(false);
    }
  };

  const couponSavings = Number(appliedCoupon?.discountAmount || 0);
  const payableAfterCoupon = Number(
    Math.max(0, summary.finalPayable - couponSavings).toFixed(2)
  );

  if (items.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          type="cart"
          title="Your cart is empty"
          description="Add grocery products to your cart before proceeding to checkout."
          actionLabel="Browse Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!delivery.contactNumber.trim() || !delivery.deliveryAddress.trim()) {
      toast.error('Please fill out your contact number and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
        deliveryInfo: {
          customerName: fixedCustomerName,
          contactNumber: delivery.contactNumber.trim(),
          deliveryAddress: delivery.deliveryAddress.trim(),
        },
        paymentMethod,
        couponCode: appliedCoupon?.code || '',
      };

      if (paymentMethod === 'cod') {
        await api.post('/orders', payload);
        clearCart();
        toast.success('Order placed with Cash on Delivery!');
        navigate('/dashboard/customer/orders', { replace: true });
        return;
      }

      const { data } = await api.post('/payments/init', payload);
      const gatewayUrl = data?.url || data?.gatewayUrl;

      if (gatewayUrl) {
        window.location.href = gatewayUrl;
        return;
      }

      if (data?.orderNumber) {
        clearCart();
        navigate(
          `/payment/success?tran_id=${encodeURIComponent(
            data.transactionId || 'GB-TX'
          )}&order=${encodeURIComponent(data.orderNumber)}`
        );
      } else {
        toast.error('Payment gateway did not return a redirect URL.');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Checkout failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-6">
        {/* Delivery Address Form */}
        <div className="bg-warm-card border border-sand-border rounded-3xl p-6 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-bold text-earthy">
              1. Delivery Information
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-olive bg-olive-tint border border-olive/25 px-2.5 py-1 rounded-full">
              <Lock className="w-3 h-3" />
              Account name verified
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Customer Name (Fixed)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  readOnly
                  disabled
                  value={fixedCustomerName}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-beige/60 border border-sand-border text-sm font-semibold text-earthy cursor-not-allowed"
                />
                <Lock className="w-3.5 h-3.5 text-muted absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Contact Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={delivery.contactNumber}
                  onChange={(e) => setDelivery((p) => ({ ...p, contactNumber: e.target.value }))}
                  placeholder="+880 1700-000000"
                  className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Delivery Address
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-muted absolute left-3.5 top-3.5" />
              <textarea
                rows={3}
                required
                value={delivery.deliveryAddress}
                onChange={(e) => setDelivery((p) => ({ ...p, deliveryAddress: e.target.value }))}
                placeholder="House, Flat, Road, Area, City"
                className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="bg-warm-card border border-sand-border rounded-3xl p-6 space-y-4 shadow-xs">
          <h2 className="font-heading text-xl font-bold text-earthy">
            2. Payment Method
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('stripe')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                paymentMethod === 'stripe'
                  ? 'bg-beige/75 border-earthy text-earthy'
                  : 'bg-cream border-sand-border text-muted'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <CreditCard className="w-4 h-4" />
                Stripe Online Payment
              </div>
              <p className="text-xs mt-1">
                Secure Visa, Mastercard & debit checkout via Stripe
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('cod')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                paymentMethod === 'cod'
                  ? 'bg-beige/75 border-earthy text-earthy'
                  : 'bg-cream border-sand-border text-muted'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <Truck className="w-4 h-4" />
                Cash on Delivery
              </div>
              <p className="text-xs mt-1">
                Pay in cash when your groceries arrive
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <aside className="lg:col-span-5 bg-warm-card border border-sand-border rounded-3xl p-6 space-y-4 shadow-xs sticky top-24">
        <h3 className="font-heading text-xl font-bold text-earthy">Order Summary</h3>

        <div className="max-h-56 overflow-y-auto divide-y divide-sand-border/70 pr-1">
          {items.map((item) => (
            <div key={item.productId} className="py-2.5 flex items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate">{item.name}</p>
                <p className="text-xs text-muted">
                  {item.quantity} × ৳{Number(item.price).toFixed(2)} ({item.storeName})
                </p>
              </div>
              <span className="font-bold text-earthy shrink-0">
                ৳{(Number(item.price) * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 border-t border-sand-border pt-4">
          <p className="text-xs font-bold text-earthy flex items-center gap-1.5">
            <Ticket className="w-3.5 h-3.5 text-burnt" />
            Have a Promo Coupon?
          </p>

          {appliedCoupon ? (
            <div className="p-3 rounded-2xl bg-olive-tint border border-olive/30 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-olive shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold text-olive truncate">
                    {appliedCoupon.code} applied (-৳{couponSavings.toFixed(2)})
                  </p>
                  <p className="text-[11px] text-muted truncate">{appliedCoupon.title}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponInput('');
                }}
                aria-label="Remove promo coupon"
                className="p-1 text-muted hover:text-red-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter promo code"
                className="gb-input flex-1 px-3 py-2 text-xs font-mono uppercase"
              />
              <button
                type="button"
                disabled={applyingCoupon}
                onClick={() => applyCouponCode(couponInput)}
                className="gb-btn-olive text-xs py-2 px-4 shrink-0"
              >
                {applyingCoupon ? 'Checking...' : 'Apply'}
              </button>
            </div>
          )}

          {availableCoupons.length > 0 && !appliedCoupon && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-semibold text-muted">Available Offers:</p>
              <div className="flex flex-wrap gap-1.5">
                {availableCoupons.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => applyCouponCode(c.code)}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-burnt-tint border border-burnt/25 text-earthy hover:bg-burnt hover:text-white transition-colors cursor-pointer"
                  >
                    {c.code} ·{' '}
                    {c.discountType === 'percent'
                      ? `${c.discountValue}% off`
                      : `৳${c.discountValue} off`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2 text-sm border-t border-b border-sand-border py-4">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span>৳{summary.regularSubtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-olive font-medium">
            <span>Product Discount</span>
            <span>-৳{summary.discountSavings.toFixed(2)}</span>
          </div>
          {couponSavings > 0 && (
            <div className="flex justify-between text-burnt font-semibold">
              <span>Promo Coupon ({appliedCoupon.code})</span>
              <span>-৳{couponSavings.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-muted">
            <span>Delivery Charge</span>
            <span>
              {summary.deliveryCharge === 0 ? 'FREE' : `৳${summary.deliveryCharge.toFixed(2)}`}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold text-base text-ink">Final Payable Amount</span>
          <span className="font-heading text-2xl font-bold text-earthy">
            ৳{payableAfterCoupon.toFixed(2)}
          </span>
        </div>

        <button type="submit" disabled={submitting} className="gb-btn-primary w-full">
          {submitting ? (
            <>
              <ButtonSpinner />
              Processing Order...
            </>
          ) : paymentMethod === 'cod' ? (
            'Confirm Cash on Delivery Order'
          ) : (
            'Proceed to Secure Payment'
          )}
        </button>
      </aside>
    </form>
  );
}
