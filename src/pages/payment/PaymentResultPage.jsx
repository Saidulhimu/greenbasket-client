import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  ShoppingBag,
  Printer,
  PackageCheck,
  Truck,
  Clock,
  Receipt,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function PaymentResultPage({ outcome = 'success' }) {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const [confirmedAt] = useState(() =>
    new Date().toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  );

  const transactionId = searchParams.get('tran_id') || searchParams.get('tx') || '';
  const orderNumber = searchParams.get('order') || '';

  useEffect(() => {
    if (outcome === 'success') {
      clearCart();
    }
  }, [outcome, clearCart]);

  const config = {
    success: {
      icon: CheckCircle2,
      headerBg: 'from-[#0F3D2E] via-[#124D3A] to-[#166534]',
      badgeClass: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/30',
      badgeLabel: 'Payment Verified · Paid',
      title: 'Order Confirmed & Paid!',
      description:
        'Thank you for shopping with GreenBasket. Your payment succeeded and the store manager is now preparing your fresh groceries.',
      statusLabel: 'Paid',
      statusTone: 'bg-emerald-100 text-emerald-800',
    },
    fail: {
      icon: XCircle,
      headerBg: 'from-red-800 via-red-700 to-rose-700',
      badgeClass: 'bg-white/15 text-red-50 border-white/25',
      badgeLabel: 'Transaction Unsuccessful',
      title: 'Payment Could Not Be Completed',
      description:
        'Your card payment did not go through and no amount was charged. You can retry checkout or choose Cash on Delivery.',
      statusLabel: 'Failed',
      statusTone: 'bg-red-100 text-red-700',
    },
    cancel: {
      icon: AlertCircle,
      headerBg: 'from-amber-700 via-amber-600 to-orange-600',
      badgeClass: 'bg-white/15 text-amber-50 border-white/25',
      badgeLabel: 'Session Cancelled',
      title: 'Checkout Session Cancelled',
      description:
        'You cancelled the Stripe payment window. All items in your cart are still saved so you can complete your order anytime.',
      statusLabel: 'Cancelled',
      statusTone: 'bg-amber-100 text-amber-800',
    },
  }[outcome];

  const Icon = config.icon;

  return (
    <div className="gb-container py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-2xl mx-auto bg-white border border-stone-200 rounded-3xl overflow-hidden shadow-lg"
      >
        {/* Hero Receipt Banner */}
        <div className={`bg-gradient-to-br ${config.headerBg} text-white px-6 sm:px-10 py-9`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <Icon className="w-8 h-8 text-white" />
              </div>
              <div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${config.badgeClass}`}
                >
                  {config.badgeLabel}
                </span>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold mt-2">
                  {config.title}
                </h1>
              </div>
            </div>
          </div>
          <p className="text-sm text-white/85 mt-4 leading-relaxed max-w-xl">
            {config.description}
          </p>
        </div>

        {/* Digital Receipt Details */}
        <div className="p-6 sm:p-10 space-y-7">
          <div className="bg-[#FAF9F6] border border-stone-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                <Receipt className="w-4 h-4 text-[#16A34A]" />
                Payment Summary
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${config.statusTone}`}>
                {config.statusLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#57534E]">Order Number</p>
                <p className="font-mono font-bold text-[#0F3D2E] mt-0.5">
                  {orderNumber || 'Pending Reference'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#57534E]">Transaction ID</p>
                <p className="font-mono font-bold text-[#0F3D2E] mt-0.5 break-all">
                  {transactionId || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#57534E]">Gateway</p>
                <p className="font-semibold text-[#1C1917] mt-0.5">Stripe Checkout</p>
              </div>
              <div>
                <p className="text-xs text-[#57534E]">Timestamp</p>
                <p className="font-semibold text-[#1C1917] mt-0.5">{confirmedAt}</p>
              </div>
            </div>
          </div>

          {/* Order Fulfillment Timeline (for successful payments) */}
          {outcome === 'success' && (
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
                What Happens Next
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/70">
                  <PackageCheck className="w-5 h-5 text-[#16A34A] mb-2" />
                  <p className="text-xs font-bold text-[#0F3D2E]">1. Store Confirmed</p>
                  <p className="text-[11px] text-[#57534E] mt-0.5">
                    Store manager received your order.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl border border-stone-200 bg-[#FAF9F6]">
                  <Clock className="w-5 h-5 text-[#0F3D2E] mb-2" />
                  <p className="text-xs font-bold text-[#0F3D2E]">2. Packing Fresh</p>
                  <p className="text-[11px] text-[#57534E] mt-0.5">
                    Items are inspected and packed.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl border border-stone-200 bg-[#FAF9F6]">
                  <Truck className="w-5 h-5 text-[#0F3D2E] mb-2" />
                  <p className="text-xs font-bold text-[#0F3D2E]">3. Doorstep Delivery</p>
                  <p className="text-[11px] text-[#57534E] mt-0.5">
                    Track live status in My Orders.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={outcome === 'success' ? '/dashboard/customer/orders' : '/dashboard/customer/cart'}
                className="gb-btn-primary text-sm"
              >
                {outcome === 'success' ? 'Track in My Orders' : 'Return to My Cart'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/shop" className="gb-btn-secondary text-sm">
                <ShoppingBag className="w-4 h-4" />
                Continue Shopping
              </Link>
            </div>

            {outcome === 'success' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#57534E] hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
