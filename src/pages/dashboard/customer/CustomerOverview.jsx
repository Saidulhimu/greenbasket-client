import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Clock, CheckCircle2, XCircle, History } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api, { getErrorMessage } from '../../../lib/api';
import StatCard from '../../../components/dashboard/StatCard';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

export default function CustomerOverview() {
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
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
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
        <div className="lg:col-span-5 bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-xs">
          <h3 className="font-heading text-lg font-bold text-earthy mb-4">
            Order Activity Summary
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5D7C3" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#786B5D' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#786B5D' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFCF5',
                    borderColor: '#E5D7C3',
                    borderRadius: '12px',
                    color: '#2E241B',
                  }}
                />
                <Bar dataKey="count" fill="#70421F" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg font-bold text-earthy">Recent Orders</h3>
            <Link
              to="/dashboard/customer/orders"
              className="text-xs font-semibold text-olive hover:underline"
            >
              View All Orders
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
                  <tr className="border-b border-sand-border text-[11px] font-bold uppercase tracking-wider text-muted">
                    <th className="py-2.5 pr-4">Order #</th>
                    <th className="py-2.5 px-4">Store</th>
                    <th className="py-2.5 px-4">Amount</th>
                    <th className="py-2.5 pl-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border/70">
                  {recentOrders.map((o) => (
                    <tr key={o._id || o.orderNumber}>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-earthy">
                        {o.orderNumber}
                      </td>
                      <td className="py-3 px-4 text-xs text-ink">{o.storeName}</td>
                      <td className="py-3 px-4 font-bold text-earthy">
                        ৳{Number(o.totalAmount || 0).toFixed(2)}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-olive-tint text-olive border border-olive/20">
                          {o.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
