import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  History,
  ShoppingCart,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import api, { getErrorMessage } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import StatCard from '../../../components/dashboard/StatCard';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

const BAR_COLORS = ['#70421F', '#D9772B', '#5E7C3A', '#B91C1C'];

export default function CustomerOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/customer/overview');
        if (!active) return;
        setStats(data?.stats || data?.data || data);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Unable to load customer overview.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (error || !stats) {
    return (
      <EmptyState
        type="orders"
        title="Overview unavailable"
        description={error || 'Unable to load your order summary right now.'}
      />
    );
  }

  const recentOrders = Array.isArray(stats.recentOrders) ? stats.recentOrders : [];
  const chartData = [
    { name: 'Total', count: Number(stats.totalOrders || 0) },
    { name: 'Pending', count: Number(stats.pendingOrders || 0) },
    { name: 'Completed', count: Number(stats.completedOrders || 0) },
    { name: 'Cancelled', count: Number(stats.cancelledOrders || 0) },
  ];

  return (
    <div className="space-y-6">
      {/* Customer Welcome Strip */}
      <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-olive">
            Personal Grocery Hub
          </p>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-earthy mt-0.5">
            Welcome back, {user?.name || 'Shopper'}
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Track your active deliveries, review past orders, and manage your shopping cart.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/dashboard/customer/cart" className="gb-btn-secondary text-xs py-2.5 px-4">
            <ShoppingCart className="w-4 h-4 text-olive" />
            My Cart
          </Link>
          <Link to="/shop" className="gb-btn-primary text-xs py-2.5 px-4">
            Shop Groceries
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 5 Customer KPI Cards (no label truncation) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard label="Total Orders" value={stats.totalOrders ?? 0} icon={ShoppingBag} tone="slate" />
        <StatCard
          label="Pending Orders"
          value={stats.pendingOrders ?? 0}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Completed Orders"
          value={stats.completedOrders ?? 0}
          icon={CheckCircle2}
        />
        <StatCard
          label="Cancelled Orders"
          value={stats.cancelledOrders ?? 0}
          icon={XCircle}
          tone="red"
        />
        <StatCard label="Recent Orders" value={recentOrders.length} icon={History} tone="slate" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)]">
          <div className="mb-4">
            <h3 className="font-heading text-lg font-bold text-earthy">
              Order Activity Summary
            </h3>
            <p className="text-xs text-muted">Breakdown of all orders you placed</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
                <Bar dataKey="count" barSize={42} radius={[10, 10, 0, 0]}>
                  {chartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-earthy">Recent Orders</h3>
              <p className="text-xs text-muted">Latest grocery purchases and delivery states</p>
            </div>
            <Link
              to="/dashboard/customer/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-olive hover:underline"
            >
              View All Orders
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <EmptyState
              type="orders"
              title="No orders have been placed"
              description="Start shopping fresh groceries and track every delivery here."
              actionLabel="Browse Shop"
              actionTo="/shop"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-beige/45 border-b border-sand-border text-[11px] font-bold uppercase tracking-wider text-muted">
                    <th className="py-2.5 px-3">Order #</th>
                    <th className="py-2.5 px-3">Store</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border/70">
                  {recentOrders.map((o) => {
                    const status = o.orderStatus || 'pending';
                    const isCancelled = status === 'cancel';
                    const isDone = status === 'Delivered';
                    return (
                      <tr key={o._id || o.orderNumber} className="hover:bg-beige/30 transition-colors">
                        <td className="py-3 px-3 font-mono text-xs font-semibold text-earthy">
                          {o.orderNumber}
                        </td>
                        <td className="py-3 px-3 text-xs font-medium text-ink">{o.storeName}</td>
                        <td className="py-3 px-3 font-bold text-earthy">
                          ৳{Number(o.totalAmount || 0).toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              isCancelled
                                ? 'bg-red-100 text-red-700'
                                : isDone
                                ? 'bg-olive-tint text-olive border border-olive/20'
                                : 'bg-beige text-earthy border border-sand-border'
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
