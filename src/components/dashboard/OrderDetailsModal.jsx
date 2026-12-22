import { X, MapPin, Phone, Store, Receipt } from 'lucide-react';
import { OrderProgressTracker, OrderStatusBadge } from './OrderStatusUI';

export default function OrderDetailsModal({ order, onClose }) {
  if (!order) return null;

  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <div className="fixed inset-0 z-50 bg-[#2E241B]/50 flex items-center justify-center p-4">
      <div className="bg-warm-card border border-sand-border rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-olive">
              Order Details
            </p>
            <div className="flex flex-wrap items-center gap-2.5 mt-1">
              <h3 className="font-heading text-xl font-bold text-earthy">
                {order.orderNumber}
              </h3>
              <OrderStatusBadge status={order.orderStatus || 'pending'} size="sm" />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="p-2 rounded-xl hover:bg-beige/70 text-muted cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <OrderProgressTracker status={order.orderStatus || 'pending'} />

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-cream border border-sand-border">
            <p className="text-muted flex items-center gap-1">
              <Store className="w-3.5 h-3.5 text-olive" /> Store
            </p>
            <p className="font-bold text-ink mt-1">{order.storeName || 'GreenBasket Store'}</p>
          </div>
          <div className="p-3 rounded-2xl bg-cream border border-sand-border">
            <p className="text-muted flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5 text-olive" /> Payment
            </p>
            <p className="font-bold text-ink mt-1">
              {order.paymentStatus || 'Unpaid'} ({order.paymentMethod?.toUpperCase() || 'COD'})
            </p>
          </div>
        </div>

        {order.deliveryInfo && (
          <div className="p-4 rounded-2xl bg-beige/45 border border-sand-border space-y-1.5 text-xs">
            <p className="font-bold text-earthy">Delivery Destination</p>
            <p className="font-semibold text-ink">{order.deliveryInfo.customerName}</p>
            <p className="text-muted flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-olive" />
              {order.deliveryInfo.contactNumber}
            </p>
            <p className="text-muted flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-olive" />
              <span>{order.deliveryInfo.deliveryAddress}</span>
            </p>
          </div>
        )}

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted mb-2">
            Ordered Groceries ({items.length})
          </p>
          <div className="divide-y divide-sand-border/80 border border-sand-border rounded-2xl overflow-hidden">
            {items.map((item, idx) => (
              <div
                key={item.productId || idx}
                className="p-3 bg-warm-card flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink truncate">{item.name}</p>
                  <p className="text-xs text-muted">
                    {item.quantity} × ৳{Number(item.price || 0).toFixed(2)}
                  </p>
                </div>
                <span className="font-bold text-earthy shrink-0">
                  ৳{(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-sand-border text-sm">
          {Number(order.couponDiscount || 0) > 0 && (
            <div className="flex items-center justify-between text-xs font-semibold text-olive">
              <span>Promo Coupon ({order.couponCode})</span>
              <span>-৳{Number(order.couponDiscount).toFixed(2)}</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-ink">Total Order Amount</span>
            <span className="font-heading text-xl font-bold text-earthy">
              ৳{Number(order.totalAmount || 0).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
