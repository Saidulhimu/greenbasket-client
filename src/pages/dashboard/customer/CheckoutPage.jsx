import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CreditCard, Truck, MapPin, Phone, User } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';
import EmptyState from '../../../components/common/EmptyState';
import { ButtonSpinner } from '../../../components/common/LoadingScreen';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, summary, clearCart } = useCart();
  const navigate = useNavigate();

  const [delivery, setDelivery] = useState({
    customerName: user?.name || '',
    contactNumber: user?.phone || '',
    deliveryAddress: user?.address || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('sslcommerz');
  const [submitting, setSubmitting] = useState(false);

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
    if (!delivery.customerName.trim() || !delivery.contactNumber.trim() || !delivery.deliveryAddress.trim()) {
      toast.error('Please fill out all delivery address fields.');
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
          customerName: delivery.customerName.trim(),
          contactNumber: delivery.contactNumber.trim(),
          deliveryAddress: delivery.deliveryAddress.trim(),
        },
        paymentMethod,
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

      // If sandbox/mock mode returns direct order confirmation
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
        <div className="bg-white border border-stone-200 rounded-3xl p-6 space-y-4 shadow-xs">
          <h2 className="font-heading text-xl font-bold text-[#0F3D2E]">
            1. Delivery Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Customer Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={delivery.customerName}
                  onChange={(e) => setDelivery((p) => ({ ...p, customerName: e.target.value }))}
                  placeholder="Full recipient name"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Contact Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={delivery.contactNumber}
                  onChange={(e) => setDelivery((p) => ({ ...p, contactNumber: e.target.value }))}
                  placeholder="+880 1700-000000"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Delivery Address
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <textarea
                rows={3}
                required
                value={delivery.deliveryAddress}
                onChange={(e) => setDelivery((p) => ({ ...p, deliveryAddress: e.target.value }))}
                placeholder="House, Flat, Road, Area, City"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="bg-white border border-stone-200 rounded-3xl p-6 space-y-4 shadow-xs">
          <h2 className="font-heading text-xl font-bold text-[#0F3D2E]">
            2. Payment Method
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('sslcommerz')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                paymentMethod === 'sslcommerz'
                  ? 'bg-emerald-50 border-[#0F3D2E] text-[#0F3D2E]'
                  : 'bg-[#FAF9F6] border-stone-200 text-[#57534E]'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <CreditCard className="w-4 h-4" />
                SSLCommerz / Online Pay
              </div>
              <p className="text-xs mt-1">
                Secure card, mobile banking & gateway checkout
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('cod')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                paymentMethod === 'cod'
                  ? 'bg-emerald-50 border-[#0F3D2E] text-[#0F3D2E]'
                  : 'bg-[#FAF9F6] border-stone-200 text-[#57534E]'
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
      <aside className="lg:col-span-5 bg-white border border-stone-200 rounded-3xl p-6 space-y-4 shadow-xs sticky top-24">
        <h3 className="font-heading text-xl font-bold text-[#0F3D2E]">Order Summary</h3>

        <div className="max-h-56 overflow-y-auto divide-y divide-stone-100 pr-1">
          {items.map((item) => (
            <div key={item.productId} className="py-2.5 flex items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="font-semibold text-[#1C1917] truncate">{item.name}</p>
                <p className="text-xs text-[#57534E]">
                  {item.quantity} × ৳{Number(item.price).toFixed(2)} ({item.storeName})
                </p>
              </div>
              <span className="font-bold text-[#0F3D2E] shrink-0">
                ৳{(Number(item.price) * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2 text-sm border-t border-b border-stone-200 py-4">
          <div className="flex justify-between text-[#57534E]">
            <span>Subtotal</span>
            <span>৳{summary.regularSubtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[#16A34A]">
            <span>Discount</span>
            <span>-৳{summary.discountSavings.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[#57534E]">
            <span>Delivery Charge</span>
            <span>
              {summary.deliveryCharge === 0 ? 'FREE' : `৳${summary.deliveryCharge.toFixed(2)}`}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold text-base text-[#1C1917]">Final Payable Amount</span>
          <span className="font-heading text-2xl font-bold text-[#0F3D2E]">
            ৳{summary.finalPayable.toFixed(2)}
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
