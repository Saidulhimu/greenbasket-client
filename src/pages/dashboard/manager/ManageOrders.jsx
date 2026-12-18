import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { ORDER_STATUS_OPTIONS } from '../../../constants/catalog';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';
import OrderDetailsModal from '../../../components/dashboard/OrderDetailsModal';

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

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
    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0F3D2E]">
            Manage Store Orders
          </h2>
          <p className="text-xs text-[#57534E]">
            Confirm incoming orders and update fulfillment status through delivery.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#0F3D2E]">
          {orders.length} Orders
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FAF9F6] border-b border-stone-200 text-[11px] font-bold uppercase tracking-wider text-[#57534E]">
              <th className="py-3.5 px-5">Order Number</th>
              <th className="py-3.5 px-5">Customer</th>
              <th className="py-3.5 px-5">Order Date</th>
              <th className="py-3.5 px-5">Total Amount</th>
              <th className="py-3.5 px-5">Payment Status</th>
              <th className="py-3.5 px-5">Order Status</th>
              <th className="py-3.5 px-5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-sm">
            {orders.map((o) => {
              const id = o._id || o.id;
              return (
                <tr key={id} className="hover:bg-[#FAF9F6]/60">
                  <td className="py-4 px-5 font-mono text-xs font-bold text-[#0F3D2E]">
                    {o.orderNumber}
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-semibold text-[#1C1917]">
                      {o.deliveryInfo?.customerName || o.customerName || 'Customer'}
                    </p>
                    <p className="text-xs text-[#57534E]">
                      {o.deliveryInfo?.contactNumber || ''}
                    </p>
                  </td>
                  <td className="py-4 px-5 text-xs text-[#57534E]">
                    {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="py-4 px-5 font-bold text-[#0F3D2E]">
                    ৳{Number(o.totalAmount || 0).toFixed(2)}
                  </td>
                  <td className="py-4 px-5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        o.paymentStatus === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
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
                      className="px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-xs font-semibold text-[#0F3D2E] focus:outline-none focus:border-[#0F3D2E]"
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
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#0F3D2E] border border-stone-200 hover:bg-emerald-50 cursor-pointer"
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
      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}
