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
      headerBg: 'from-[#5A3418] via-[#70421F] to-[#5E7C3A]',
      badgeClass: 'bg-[#FFF7E8]/15 text-[#FFF7E8] border-[#E5D7C3]/35',
      badgeLabel: 'Payment Verified · Paid',
      title: 'Order Confirmed & Paid!',
      description:
        'Thank you for shopping with GreenBasket. Your payment succeeded and the store manager is now preparing your fresh groceries.',
      statusLabel: 'Paid',
      statusTone: 'bg-olive-tint text-olive border border-olive/25',
    },
    fail: {
      icon: XCircle,
      headerBg: 'from-red-900 via-red-800 to-rose-800',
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
      headerBg: 'from-[#9A4E16] via-[#B85E1E] to-[#D9772B]',
      badgeClass: 'bg-white/15 text-cream border-white/25',
      badgeLabel: 'Session Cancelled',
      title: 'Checkout Session Cancelled',
      description:
        'You cancelled the Stripe payment window. All items in your cart are still saved so you can complete your order anytime.',
      statusLabel: 'Cancelled',
      statusTone: 'bg-burnt-tint text-earthy border border-burnt/25',
    },
  }[outcome];

  const Icon = config.icon;

  return (
    <div className="gb-container py-12 sm:py-16 print:py-2 print:px-0">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-2xl mx-auto bg-warm-card border border-sand-border rounded-3xl overflow-hidden shadow-lg print:shadow-none print:max-w-full"
      >
        {/* Print-only Brand Header */}
        <div className="hidden print:flex items-center justify-between px-8 py-3 bg-cream border-b border-sand-border text-xs">
          <span className="font-heading text-base font-bold text-earthy">
            GreenBasket · Official Payment Receipt
          </span>
          <span className="text-muted">{confirmedAt}</span>
        </div>

        {/* Hero Receipt Banner */}
        <div className={`bg-gradient-to-br ${config.headerBg} text-cream px-6 sm:px-10 py-9 print:py-6`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <Icon className="w-8 h-8 text-warm-card" />
              </div>
              <div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${config.badgeClass}`}
                >
                  {config.badgeLabel}
                </span>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold mt-2 text-warm-card">
                  {config.title}
                </h1>
              </div>
            </div>
          </div>
          <p className="text-sm text-cream/90 mt-4 leading-relaxed max-w-xl">
            {config.description}
          </p>
        </div>

        {/* Digital Receipt Details */}
        <div className="p-6 sm:p-10 print:p-6 space-y-7 print:space-y-5">
          <div className="bg-beige/45 border border-sand-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-earthy">
                <Receipt className="w-4 h-4 text-olive" />
                Payment Summary
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${config.statusTone}`}>
                {config.statusLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-muted">Order Number</p>
                <p className="font-mono font-bold text-earthy mt-0.5">
                  {orderNumber || 'Pending Reference'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Transaction ID</p>
                <p className="font-mono font-bold text-earthy mt-0.5 break-all">
                  {transactionId || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Gateway</p>
                <p className="font-semibold text-ink mt-0.5">Stripe Checkout</p>
              </div>
              <div>
                <p className="text-xs text-muted">Timestamp</p>
                <p className="font-semibold text-ink mt-0.5">{confirmedAt}</p>
              </div>
            </div>
          </div>

          {/* Order Fulfillment Timeline (for successful payments) */}
          {outcome === 'success' && (
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">
                What Happens Next
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl border border-olive/30 bg-olive-tint">
                  <PackageCheck className="w-5 h-5 text-olive mb-2" />
                  <p className="text-xs font-bold text-earthy">1. Store Confirmed</p>
                  <p className="text-[11px] text-muted mt-0.5">
                    Store manager received your order.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl border border-sand-border bg-cream">
                  <Clock className="w-5 h-5 text-earthy mb-2" />
                  <p className="text-xs font-bold text-earthy">2. Packing Fresh</p>
                  <p className="text-[11px] text-muted mt-0.5">
                    Items are inspected and packed.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl border border-sand-border bg-cream">
                  <Truck className="w-5 h-5 text-earthy mb-2" />
                  <p className="text-xs font-bold text-earthy">3. Doorstep Delivery</p>
                  <p className="text-[11px] text-muted mt-0.5">
                    Track live status in My Orders.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="print:hidden flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sand-border">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-muted hover:bg-beige/70 transition-colors cursor-pointer"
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
