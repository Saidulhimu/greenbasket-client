import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Eye, Store, XCircle } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';
import OrderDetailsModal from '../../../components/dashboard/OrderDetailsModal';
import {
  OrderProgressTracker,
  OrderStatusBadge,
} from '../../../components/dashboard/OrderStatusUI';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/customer/orders');
      setOrders(data?.orders || data?.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load your orders.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancelOrder = async (order) => {
    const id = order._id || order.id;
    setCancellingId(id);
    try {
      await api.patch(`/customer/orders/${id}/cancel`);
      setOrders((prev) =>
        prev.map((o) => ((o._id || o.id) === id ? { ...o, orderStatus: 'cancel' } : o))
      );
      toast.success(`Order ${order.orderNumber} has been cancelled.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to cancel this order.'));
    } finally {
      setCancellingId('');
    }
  };

  if (loading) return <DashboardSkeleton />;

  if (orders.length === 0) {
    return (
      <EmptyState
        type="orders"
        title="No orders have been placed"
        description="Once you place a grocery order, you can track its live status and payment details here."
        actionLabel="Start Shopping"
        actionTo="/shop"
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-warm-card border border-sand-border rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <h2 className="font-heading text-xl font-bold text-earthy">My Orders</h2>
          <p className="text-xs text-muted mt-0.5">
            Track live store confirmation, packing stages, and doorstep delivery.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-olive-tint text-olive border border-olive/20">
          {orders.length} Orders
        </span>
      </div>

      <div className="space-y-4">
        {orders.map((o) => {
          const id = o._id || o.id;
          const status = o.orderStatus || 'pending';
          const canCancel = status === 'pending' || status === 'confirm';
          const itemCount = Array.isArray(o.items) ? o.items.length : 0;

          return (
            <article
              key={id}
              className="bg-warm-card border border-sand-border rounded-2xl p-5 space-y-4 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)]"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-earthy">
                      {o.orderNumber}
                    </span>
                    <OrderStatusBadge status={status} size="sm" />
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        o.paymentStatus === 'Paid'
                          ? 'bg-olive-tint text-olive border border-olive/25'
                          : 'bg-burnt-tint text-earthy border border-burnt/25'
                      }`}
                    >
                      {o.paymentStatus || 'Unpaid'} ({o.paymentMethod?.toUpperCase() || 'COD'})
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <Store className="w-3.5 h-3.5 text-olive" />
                      {o.storeName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-olive" />
                      {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : '-'}
                    </span>
                    <span>{itemCount} grocery item(s)</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="mr-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Total Amount
                    </p>
                    <p className="font-heading text-xl font-bold text-earthy leading-none mt-0.5">
                      ৳{Number(o.totalAmount || 0).toFixed(2)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOrder(o)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-earthy border border-sand-border bg-cream hover:bg-beige/70 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Details
                  </button>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === id}
                      onClick={() => handleCancelOrder(o)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>

              <OrderProgressTracker status={status} />
            </article>
          );
        })}
      </div>

      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}
