import { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  Store,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Banknote,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import api, { getErrorMessage } from '../../../lib/api';
import StatCard from '../../../components/dashboard/StatCard';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/admin/overview');
        if (!active) return;
        setStats(data?.stats || data?.data || data);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Could not fetch admin analytics.'));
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
        title="Admin analytics unavailable"
        description={error || 'Unable to load platform overview data from the server.'}
      />
    );
  }

  const revenueChartData = Array.isArray(stats.monthlyRevenue) ? stats.monthlyRevenue : [];
  const orderBreakdown = [
    { name: 'Pending', count: Number(stats.pendingOrders || 0) },
    { name: 'Delivered', count: Number(stats.deliveredOrders || 0) },
    {
      name: 'Active/Other',
      count: Math.max(
        0,
        Number(stats.totalOrders || 0) -
          Number(stats.pendingOrders || 0) -
          Number(stats.deliveredOrders || 0)
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Customers"
          value={stats.totalCustomers ?? 0}
          subtitle="Registered shoppers"
          icon={Users}
        />
        <StatCard
          label="Total Store Managers"
          value={stats.totalStoreManagers ?? 0}
          subtitle="Grocery store partners"
          icon={UserCheck}
          tone="slate"
        />
        <StatCard
          label="Total Stores"
          value={stats.totalStores ?? 0}
          subtitle="Active market stores"
          icon={Store}
        />
        <StatCard
          label="Total Products"
          value={stats.totalProducts ?? 0}
          subtitle="Listed grocery items"
          icon={Package}
          tone="slate"
        />
        <StatCard
          label="Total Orders"
          value={stats.totalOrders ?? 0}
          subtitle="All platform orders"
          icon={ShoppingBag}
        />
        <StatCard
          label="Pending Orders"
          value={stats.pendingOrders ?? 0}
          subtitle="Awaiting fulfillment"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Delivered Orders"
          value={stats.deliveredOrders ?? 0}
          subtitle="Completed deliveries"
          icon={CheckCircle2}
        />
        <StatCard
          label="Total Revenue"
          value={`৳${Number(stats.totalRevenue ?? 0).toLocaleString()}`}
          subtitle="From successful payments"
          icon={Banknote}
          tone="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-xs">
          <h3 className="font-heading text-lg font-bold text-earthy mb-4">
            Revenue Trend (Successful Payments)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5E7C3A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#5E7C3A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5D7C3" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#786B5D' }} />
                <YAxis tick={{ fontSize: 12, fill: '#786B5D' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFCF5',
                    borderColor: '#E5D7C3',
                    borderRadius: '12px',
                    color: '#2E241B',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#5E7C3A"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-xs">
          <h3 className="font-heading text-lg font-bold text-earthy mb-4">
            Order Fulfillment Breakdown
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderBreakdown}>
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
      </div>
    </div>
  );
}
