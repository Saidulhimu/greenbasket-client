import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  PackageX,
  ShoppingBag,
  Clock,
  Truck,
  Banknote,
  PlusCircle,
  ClipboardList,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api, { getErrorMessage } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import StatCard from '../../../components/dashboard/StatCard';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

const PIE_COLORS = ['#5E7C3A', '#D9772B', '#B91C1C'];
const ORDER_BAR_COLORS = ['#70421F', '#D9772B', '#5E7C3A'];

export default function ManagerOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [restockingId, setRestockingId] = useState('');

  const loadStats = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/manager/overview');
      setStats(data?.stats || data?.data || data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load store analytics.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleQuickRestock = async (item, addAmount) => {
    setRestockingId(item._id);
    try {
      await api.patch(`/manager/products/${item._id}/restock`, { addStock: addAmount });
      toast.success(`Added +${addAmount} units to "${item.name}".`);
      await loadStats({ silent: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to restock product.'));
    } finally {
      setRestockingId('');
    }
  };

  if (loading) return <DashboardSkeleton />;

  if (error || !stats) {
    return (
      <EmptyState
        type="products"
        title="Store analytics unavailable"
        description={error || 'Unable to load your store statistics.'}
      />
    );
  }

  const stockChartData = [
    { name: 'Available', value: Number(stats.availableProducts || 0) },
    { name: 'Low Stock', value: Number(stats.lowStockProducts || 0) },
    { name: 'Out of Stock', value: Number(stats.outOfStockProducts || 0) },
  ];

  const orderChartData = [
    { name: 'Total Orders', count: Number(stats.totalOrders || 0) },
    { name: 'Pending', count: Number(stats.pendingOrders || 0) },
    { name: 'Completed', count: Number(stats.completedOrders || 0) },
  ];

  return (
    <div className="space-y-6">
      {/* Store Header Strip */}
      <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-olive">
            Store Operations
          </p>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-earthy mt-0.5">
            {user?.storeName || 'Assigned Grocery Store'}
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Monitor stock health, active customer orders, and total store revenue.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/dashboard/manager/orders" className="gb-btn-secondary text-xs py-2.5 px-4">
            <ClipboardList className="w-4 h-4 text-olive" />
            Manage Orders
          </Link>
          <Link to="/dashboard/manager/add-product" className="gb-btn-primary text-xs py-2.5 px-4">
            <PlusCircle className="w-4 h-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* 8 Store KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Products"
          value={stats.totalProducts ?? 0}
          subtitle="In your assigned store"
          icon={Package}
          tone="slate"
        />
        <StatCard
          label="Available Products"
          value={stats.availableProducts ?? 0}
          subtitle="Ready for purchase"
          icon={CheckCircle2}
        />
        <StatCard
          label="Low Stock Products"
          value={stats.lowStockProducts ?? 0}
          subtitle="1 to 5 units remaining"
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          label="Out of Stock"
          value={stats.outOfStockProducts ?? 0}
          subtitle="Needs restocking"
          icon={PackageX}
          tone="red"
        />
        <StatCard
          label="Total Orders"
          value={stats.totalOrders ?? 0}
          subtitle="Assigned store orders"
          icon={ShoppingBag}
          tone="slate"
        />
        <StatCard
          label="Pending Orders"
          value={stats.pendingOrders ?? 0}
          subtitle="Needs confirmation"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Completed Orders"
          value={stats.completedOrders ?? 0}
          subtitle="Successfully delivered"
          icon={Truck}
        />
        <StatCard
          label="Total Sales"
          value={`৳${Number(stats.totalSales ?? 0).toLocaleString()}`}
          subtitle="Non-cancelled revenue"
          icon={Banknote}
          tone="amber"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-earthy">
                Inventory Health Breakdown
              </h3>
              <p className="text-xs text-muted">Stock distribution across your catalog</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-olive-tint text-olive border border-olive/20">
              {stats.totalProducts ?? 0} Items
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="46%"
                  innerRadius={56}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {stockChartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFCF5',
                    borderColor: '#E5D7C3',
                    borderRadius: '12px',
                    color: '#2E241B',
                    fontSize: '12px',
                  }}
                />
                <Legend verticalAlign="bottom" height={32} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-earthy">
                Store Order Volume
              </h3>
              <p className="text-xs text-muted">Total, pending, and completed deliveries</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-beige text-earthy border border-sand-border">
              {stats.totalOrders ?? 0} Orders
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5D7C3" vertical={false} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#786B5D' }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#786B5D' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFCF5',
                    borderColor: '#E5D7C3',
                    borderRadius: '12px',
                    color: '#2E241B',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" barSize={46} radius={[10, 10, 0, 0]}>
                  {orderChartData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={ORDER_BAR_COLORS[idx % ORDER_BAR_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Low-Stock Quick Restock Panel */}
      <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-burnt-tint border border-burnt/25 text-burnt flex items-center justify-center">
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-earthy">
                Low-Stock Quick Restock Alerts
              </h3>
              <p className="text-xs text-muted">
                Products with 5 or fewer units left — restock directly with one click.
              </p>
            </div>
          </div>
          <Link to="/dashboard/manager/store" className="gb-btn-secondary text-xs py-2 px-3.5">
            View Full Store Catalog
          </Link>
        </div>

        {!Array.isArray(stats.lowStockItems) || stats.lowStockItems.length === 0 ? (
          <div className="p-5 rounded-2xl bg-olive-tint/60 border border-olive/20 flex items-center gap-3 text-sm font-medium text-olive">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            All products in your store are well stocked (above 5 units).
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {stats.lowStockItems.map((item) => {
              const qty = Number(item.stockQuantity || 0);
              const busy = restockingId === item._id;
              return (
                <div
                  key={item._id}
                  className="p-3.5 rounded-2xl bg-cream border border-sand-border flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover border border-sand-border shrink-0 bg-beige/60"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink truncate">{item.name}</p>
                      <p className="text-xs text-muted">
                        {item.unit} ·{' '}
                        <span
                          className={`font-bold ${
                            qty === 0 ? 'text-red-700' : 'text-burnt'
                          }`}
                        >
                          {qty === 0 ? 'Out of Stock (0)' : `${qty} left`}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleQuickRestock(item, 5)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-olive-tint text-olive border border-olive/25 hover:bg-olive hover:text-warm-card disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${busy ? 'animate-spin' : ''}`} />
                      +5
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleQuickRestock(item, 15)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-earthy text-warm-card hover:bg-earthy-hover disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      +15
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
