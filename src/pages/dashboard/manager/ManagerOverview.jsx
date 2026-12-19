import { useEffect, useState } from 'react';
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  PackageX,
  ShoppingBag,
  Clock,
  Truck,
  Banknote,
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
} from 'recharts';
import api, { getErrorMessage } from '../../../lib/api';
import StatCard from '../../../components/dashboard/StatCard';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

const PIE_COLORS = ['#5E7C3A', '#D9772B', '#B91C1C'];

export default function ManagerOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/manager/overview');
        if (!active) return;
        setStats(data?.stats || data?.data || data);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Unable to load store analytics.'));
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
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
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
          subtitle="Stock 1 - 5 units"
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
          subtitle="Store revenue"
          icon={Banknote}
          tone="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-xs">
          <h3 className="font-heading text-lg font-bold text-earthy mb-4">
            Inventory Health Breakdown
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={4}
                  label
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
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-warm-card border border-sand-border rounded-2xl p-5 sm:p-6 shadow-xs">
          <h3 className="font-heading text-lg font-bold text-earthy mb-4">
            Store Order Volume
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderChartData}>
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
                <Bar dataKey="count" fill="#5E7C3A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
