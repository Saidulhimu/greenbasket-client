import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, XCircle } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';
import OrderDetailsModal from '../../../components/dashboard/OrderDetailsModal';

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
    <div className="bg-warm-card border border-sand-border rounded-2xl overflow-hidden shadow-xs">
      <div className="px-6 py-4 border-b border-sand-border flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-bold text-earthy">My Orders</h2>
          <p className="text-xs text-muted">
            Track store confirmation, delivery progress, and payment status.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-olive-tint text-olive border border-olive/20">
          {orders.length} Orders
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-beige/55 border-b border-sand-border text-[11px] font-bold uppercase tracking-wider text-muted">
              <th className="py-3.5 px-5">Order Number</th>
              <th className="py-3.5 px-5">Store Name</th>
              <th className="py-3.5 px-5">Order Date</th>
              <th className="py-3.5 px-5">Total Amount</th>
              <th className="py-3.5 px-5">Payment</th>
              <th className="py-3.5 px-5">Order Status</th>
              <th className="py-3.5 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-border/70 text-sm">
            {orders.map((o) => {
              const id = o._id || o.id;
              const status = o.orderStatus || 'pending';
              const canCancel = status === 'pending' || status === 'confirm';
              return (
                <tr key={id} className="hover:bg-beige/30 transition-colors">
                  <td className="py-4 px-5 font-mono text-xs font-bold text-earthy">
                    {o.orderNumber}
                  </td>
                  <td className="py-4 px-5 font-medium text-ink">{o.storeName}</td>
                  <td className="py-4 px-5 text-xs text-muted">
                    {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="py-4 px-5 font-bold text-earthy">
                    ৳{Number(o.totalAmount || 0).toFixed(2)}
                  </td>
                  <td className="py-4 px-5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        o.paymentStatus === 'Paid'
                          ? 'bg-olive-tint text-olive border border-olive/25'
                          : 'bg-burnt-tint text-earthy border border-burnt/25'
                      }`}
                    >
                      {o.paymentStatus || 'Unpaid'}
                    </span>
                  </td>
                  <td className="py-4 px-5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        status === 'cancel'
                          ? 'bg-red-100 text-red-700'
                          : status === 'Delivered'
                          ? 'bg-olive-tint text-olive border border-olive/25'
                          : 'bg-beige text-earthy border border-sand-border'
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(o)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-earthy border border-sand-border hover:bg-beige/70 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>
                      {canCancel && (
                        <button
                          type="button"
                          disabled={cancellingId === id}
                          onClick={() => handleCancelOrder(o)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}
