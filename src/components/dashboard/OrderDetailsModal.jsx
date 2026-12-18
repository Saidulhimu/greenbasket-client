import { X, MapPin, Phone, Store, Receipt } from 'lucide-react';

export default function OrderDetailsModal({ order, onClose }) {
  if (!order) return null;

  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white border border-stone-200 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">
              Order Details
            </p>
            <h3 className="font-heading text-xl font-bold text-[#0F3D2E] mt-0.5">
              {order.orderNumber}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="p-2 rounded-xl hover:bg-stone-100 text-stone-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-stone-200">
            <p className="text-[#57534E] flex items-center gap-1">
              <Store className="w-3.5 h-3.5 text-[#16A34A]" /> Store
            </p>
            <p className="font-bold text-[#1C1917] mt-1">{order.storeName || 'GreenBasket Store'}</p>
          </div>
          <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-stone-200">
            <p className="text-[#57534E] flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5 text-[#16A34A]" /> Payment
            </p>
            <p className="font-bold text-[#1C1917] mt-1">
              {order.paymentStatus || 'Unpaid'} ({order.paymentMethod?.toUpperCase() || 'COD'})
            </p>
          </div>
        </div>

        {order.deliveryInfo && (
          <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200 space-y-1.5 text-xs">
            <p className="font-bold text-[#0F3D2E]">Delivery Destination</p>
            <p className="font-semibold text-[#1C1917]">{order.deliveryInfo.customerName}</p>
            <p className="text-[#57534E] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              {order.deliveryInfo.contactNumber}
            </p>
            <p className="text-[#57534E] flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{order.deliveryInfo.deliveryAddress}</span>
            </p>
          </div>
        )}

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2">
            Ordered Groceries ({items.length})
          </p>
          <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden">
            {items.map((item, idx) => (
              <div
                key={item.productId || idx}
                className="p-3 bg-white flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#1C1917] truncate">{item.name}</p>
                  <p className="text-xs text-[#57534E]">
                    {item.quantity} × ৳{Number(item.price || 0).toFixed(2)}
                  </p>
                </div>
                <span className="font-bold text-[#0F3D2E] shrink-0">
                  ৳{(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-stone-200">
          <span className="text-sm font-bold text-[#1C1917]">Total Order Amount</span>
          <span className="font-heading text-xl font-bold text-[#0F3D2E]">
            ৳{Number(order.totalAmount || 0).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
