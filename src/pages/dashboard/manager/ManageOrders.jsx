import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { ORDER_STATUS_OPTIONS } from '../../../constants/catalog';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';
import OrderDetailsModal from '../../../components/dashboard/OrderDetailsModal';

const STATUS_TABS = ['All', 'pending', 'confirm', 'Processing', 'Out for Delivery', 'Delivered'];

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/manager/orders');
      setOrders(data?.orders || data?.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load incoming orders.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => (o.orderStatus || 'pending') === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      await api.patch(`/manager/orders/${orderId}/status`, { orderStatus: nextStatus });
      setOrders((prev) =>
        prev.map((o) => ((o._id || o.id) === orderId ? { ...o, orderStatus: nextStatus } : o))
      );
      toast.success(`Order status updated to "${nextStatus}".`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update order status.'));
    } finally {
      setUpdatingId('');
    }
  };

  if (loading) return <DashboardSkeleton />;

  if (orders.length === 0) {
    return (
      <EmptyState
        type="orders"
        title="No orders placed yet"
        description="Incoming customer orders for your assigned store will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-warm-card border border-sand-border rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="font-heading text-lg font-bold text-earthy">
            Manage Store Orders
          </h2>
          <p className="text-xs text-muted">
            Confirm incoming orders and update fulfillment status through delivery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab
                  ? 'bg-earthy text-warm-card'
                  : 'bg-cream border border-sand-border text-muted hover:border-earthy hover:text-earthy'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <EmptyState
          type="orders"
          title={`No "${statusFilter}" orders`}
          description="No orders in your store currently match this status filter."
          actionLabel="Show All Orders"
          onAction={() => setStatusFilter('All')}
        />
      ) : (
        <div className="bg-warm-card border border-sand-border rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-beige/55 border-b border-sand-border text-[11px] font-bold uppercase tracking-wider text-muted">
                  <th className="py-3.5 px-5">Order Number</th>
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-5">Order Date</th>
                  <th className="py-3.5 px-5">Total Amount</th>
                  <th className="py-3.5 px-5">Payment Status</th>
                  <th className="py-3.5 px-5">Order Status</th>
                  <th className="py-3.5 px-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border/70 text-sm">
                {filteredOrders.map((o) => {
                  const id = o._id || o.id;
                  return (
                    <tr key={id} className="hover:bg-beige/30 transition-colors">
                      <td className="py-4 px-5 font-mono text-xs font-bold text-earthy">
                        {o.orderNumber}
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-semibold text-ink">
                          {o.deliveryInfo?.customerName || o.customerName || 'Customer'}
                        </p>
                        <p className="text-xs text-muted">
                          {o.deliveryInfo?.contactNumber || ''}
                        </p>
                      </td>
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
                        <select
                          disabled={updatingId === id}
                          value={o.orderStatus || 'pending'}
                          onChange={(e) => handleStatusChange(id, e.target.value)}
                          className="px-3 py-1.5 rounded-xl bg-cream border border-sand-border text-xs font-semibold text-earthy focus:outline-none focus:border-earthy"
                        >
                          {ORDER_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(o)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-earthy border border-sand-border hover:bg-beige/70 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Items
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}
