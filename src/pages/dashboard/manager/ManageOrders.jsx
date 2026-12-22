import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowRight, Calendar, Eye, Phone, Search, User, X } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';
import OrderDetailsModal from '../../../components/dashboard/OrderDetailsModal';
import {
  ORDER_STATUS_META,
  OrderProgressTracker,
  OrderStatusPicker,
} from '../../../components/dashboard/OrderStatusUI';

const STATUS_TABS = [
  'All',
  'pending',
  'confirm',
  'Processing',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
  'cancel',
];

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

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
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus =
        statusFilter === 'All' || (o.orderStatus || 'pending') === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const orderNo = String(o.orderNumber || '').toLowerCase();
      const custName = String(
        o.deliveryInfo?.customerName || o.customerName || ''
      ).toLowerCase();
      const phone = String(o.deliveryInfo?.contactNumber || '').toLowerCase();
      return orderNo.includes(q) || custName.includes(q) || phone.includes(q);
    });
  }, [orders, statusFilter, searchQuery]);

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
    <div className="space-y-5">
      <div className="bg-warm-card border border-sand-border rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-earthy">
              Manage Store Orders
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Confirm incoming orders and guide deliveries stage by stage.
            </p>
          </div>
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order #, customer, phone..."
                className="gb-input pl-9 pr-8 py-2 text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear order search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-olive-tint text-olive border border-olive/25 shrink-0">
              {filteredOrders.length} / {orders.length}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => {
            const label = tab === 'All' ? 'All' : ORDER_STATUS_META[tab]?.label || tab;
            return (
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
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <EmptyState
          type="orders"
          title={`No "${ORDER_STATUS_META[statusFilter]?.label || statusFilter}" orders`}
          description="No orders in your store currently match this status filter."
          actionLabel="Show All Orders"
          onAction={() => setStatusFilter('All')}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((o) => {
            const id = o._id || o.id;
            const currentStatus = o.orderStatus || 'pending';
            const meta = ORDER_STATUS_META[currentStatus] || ORDER_STATUS_META.pending;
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
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          o.paymentStatus === 'Paid'
                            ? 'bg-olive-tint text-olive border border-olive/25'
                            : 'bg-burnt-tint text-earthy border border-burnt/25'
                        }`}
                      >
                        {o.paymentStatus || 'Unpaid'} ({o.paymentMethod?.toUpperCase() || 'COD'})
                      </span>
                      <span className="text-xs text-muted inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-olive" />
                        {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : '-'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                        <User className="w-3.5 h-3.5 text-olive" />
                        {o.deliveryInfo?.customerName || o.customerName || 'Customer'}
                      </span>
                      {o.deliveryInfo?.contactNumber && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-olive" />
                          {o.deliveryInfo.contactNumber}
                        </span>
                      )}
                      <span>{itemCount} grocery item(s)</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="mr-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                        Order Total
                      </p>
                      <p className="font-heading text-xl font-bold text-earthy leading-none mt-0.5">
                        ৳{Number(o.totalAmount || 0).toFixed(2)}
                      </p>
                    </div>

                    {meta.next && (
                      <button
                        type="button"
                        disabled={updatingId === id}
                        onClick={() => handleStatusChange(id, meta.next)}
                        className="gb-btn-olive text-xs py-2 px-3.5"
                      >
                        {meta.nextLabel}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <OrderStatusPicker
                      value={currentStatus}
                      disabled={updatingId === id}
                      onChange={(nextStatus) => handleStatusChange(id, nextStatus)}
                    />

                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-earthy border border-sand-border bg-cream hover:bg-beige/70 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Items
                    </button>
                  </div>
                </div>

                <OrderProgressTracker status={currentStatus} />
              </article>
            );
          })}
        </div>
      )}
      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}
