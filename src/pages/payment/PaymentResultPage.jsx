import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function PaymentResultPage({ outcome = 'success' }) {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();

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
      tone: 'bg-emerald-50 text-[#16A34A]',
      title: 'Payment Successful!',
      description:
        'Thank you for shopping with GreenBasket. Your payment has been confirmed and the store manager has received your order.',
    },
    fail: {
      icon: XCircle,
      tone: 'bg-red-50 text-red-600',
      title: 'Payment Failed',
      description:
        'Your online payment could not be completed. No funds were charged. You can retry checkout or select Cash on Delivery.',
    },
    cancel: {
      icon: AlertCircle,
      tone: 'bg-amber-50 text-[#D97706]',
      title: 'Payment Cancelled',
      description:
        'You cancelled the payment session. Your cart items are still saved so you can complete checkout anytime.',
    },
  }[outcome];

  const Icon = config.icon;

  return (
    <div className="gb-container py-16 flex items-center justify-center">
      <div className="max-w-lg w-full bg-white border border-stone-200 rounded-3xl p-8 text-center space-y-5 shadow-sm">
        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${config.tone}`}
        >
          <Icon className="w-8 h-8" />
        </div>

        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
          {config.title}
        </h1>
        <p className="text-sm text-[#57534E] leading-relaxed">{config.description}</p>

        {(transactionId || orderNumber) && (
          <div className="bg-[#FAF9F6] border border-stone-200 rounded-2xl p-4 text-left space-y-1.5 text-xs">
            {orderNumber && (
              <div className="flex justify-between">
                <span className="text-[#57534E]">Order Number:</span>
                <span className="font-mono font-bold text-[#0F3D2E]">{orderNumber}</span>
              </div>
            )}
            {transactionId && (
              <div className="flex justify-between">
                <span className="text-[#57534E]">Transaction ID:</span>
                <span className="font-mono font-bold text-[#0F3D2E]">{transactionId}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/dashboard/customer/orders" className="gb-btn-primary text-sm">
            View My Orders
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/shop" className="gb-btn-secondary text-sm">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
