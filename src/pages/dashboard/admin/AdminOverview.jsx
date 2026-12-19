import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Store,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Banknote,
  ArrowRight,
  Receipt,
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
  Cell,
} from 'recharts';
import api, { getErrorMessage } from '../../../lib/api';
import StatCard from '../../../components/dashboard/StatCard';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

const BAR_COLORS = ['#D9772B', '#5E7C3A', '#70421F'];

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
      name: 'In Progress',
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
      {/* Executive Header Strip */}
      <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-olive">
            Platform Analytics
          </p>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-earthy mt-0.5">
            Marketplace Operations Overview
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Live MongoDB aggregation across customers, store managers, orders, and paid revenue.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/dashboard/admin/managers" className="gb-btn-secondary text-xs py-2.5 px-4">
            <Users className="w-4 h-4 text-olive" />
            Store Managers
          </Link>
          <Link to="/dashboard/admin/transactions" className="gb-btn-primary text-xs py-2.5 px-4">
            <Receipt className="w-4 h-4" />
            Transactions
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 8 Dynamic KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Customers"
          value={stats.totalCustomers ?? 0}
          subtitle="Registered shoppers"
          icon={Users}
        />
        <StatCard
          label="Total Store Managers"
          value={stats.totalStoreManagers ?? 0}
          subtitle="Partner store accounts"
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
          subtitle="Awaiting confirmation"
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
          subtitle="Confirmed paid orders"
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
                Revenue Trend
              </h3>
              <p className="text-xs text-muted">Daily successful payments (BDT)</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-olive-tint text-olive border border-olive/20">
              Paid Only
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5E7C3A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#5E7C3A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5D7C3" vertical={false} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#786B5D' }}
                />
                <YAxis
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
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#5E7C3A"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#5E7C3A', stroke: '#FFFCF5', strokeWidth: 2 }}
                  fillOpacity={1}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-earthy">
                Order Fulfillment Breakdown
              </h3>
              <p className="text-xs text-muted">Status distribution across stores</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-beige text-earthy border border-sand-border">
              {stats.totalOrders ?? 0} Total
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderBreakdown} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
                  {orderBreakdown.map((entry, idx) => (
                    <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
