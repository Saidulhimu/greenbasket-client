import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Bell,
  Copy,
  Plus,
  Send,
  Ticket,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { ButtonSpinner, DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

function defaultExpiryDate() {
  const d = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  return d.toISOString().split('T')[0];
}

export default function ManageCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [broadcastingId, setBroadcastingId] = useState('');

  const [form, setForm] = useState({
    code: '',
    title: '',
    description: '',
    discountType: 'percent',
    discountValue: '15',
    maxDiscountAmount: '250',
    minOrderAmount: '500',
    usageLimit: '100',
    expiresAt: defaultExpiryDate(),
    isPublic: true,
    notifyCustomers: true,
  });

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/coupons');
      setCoupons(data?.coupons || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load coupons.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/admin/coupons', {
        ...form,
        discountValue: Number(form.discountValue),
        maxDiscountAmount: Number(form.maxDiscountAmount || 0),
        minOrderAmount: Number(form.minOrderAmount || 0),
        usageLimit: Number(form.usageLimit || 0),
      });
      setCoupons((prev) => [data.coupon, ...prev]);
      toast.success(
        data?.notifiedCount > 0
          ? `Coupon "${data.coupon.code}" created and sent to ${data.notifiedCount} customer(s)!`
          : `Coupon "${data.coupon.code}" created successfully.`
      );
      setForm({
        code: '',
        title: '',
        description: '',
        discountType: 'percent',
        discountValue: '15',
        maxDiscountAmount: '250',
        minOrderAmount: '500',
        usageLimit: '100',
        expiresAt: defaultExpiryDate(),
        isPublic: true,
        notifyCustomers: true,
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not create coupon.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (coupon) => {
    try {
      const { data } = await api.patch(`/admin/coupons/${coupon._id}`, {
        isActive: !coupon.isActive,
      });
      setCoupons((prev) =>
        prev.map((c) => (c._id === coupon._id ? data.coupon : c))
      );
      toast.success(
        data.coupon.isActive
          ? `Coupon "${coupon.code}" activated.`
          : `Coupon "${coupon.code}" paused.`
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update coupon status.'));
    }
  };

  const handleBroadcast = async (coupon) => {
    setBroadcastingId(coupon._id);
    try {
      const { data } = await api.post(`/admin/coupons/${coupon._id}/broadcast`);
      toast.success(data?.message || `Promo "${coupon.code}" sent to customers!`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not notify customers.'));
    } finally {
      setBroadcastingId('');
    }
  };

  const handleDelete = async (coupon) => {
    try {
      await api.delete(`/admin/coupons/${coupon._id}`);
      setCoupons((prev) => prev.filter((c) => c._id !== coupon._id));
      toast.success(`Deleted coupon "${coupon.code}".`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete coupon.'));
    }
  };

  const handleCopy = (code) => {
    window.navigator?.clipboard?.writeText(code);
    toast.success(`Copied promo code "${code}"`);
  };

  return (
    <div className="space-y-6">
      {/* Create Coupon Form */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-warm-card border border-sand-border rounded-3xl p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-burnt-tint border border-burnt/25 text-burnt flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-earthy">
                Create Promo Coupon
              </h2>
              <p className="text-xs text-muted">
                Launch discount campaigns, display them at Checkout, or notify all customers instantly.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Coupon Code
              </label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) =>
                  setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                }
                placeholder="e.g., FRESH15"
                className="gb-input px-3.5 py-2.5 text-sm font-mono uppercase"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Campaign Title
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Weekend Fresh Harvest Discount"
                className="gb-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Expiry Date
              </label>
              <input
                type="date"
                required
                value={form.expiresAt}
                onChange={(e) => setForm((p) => ({ ...p, expiresAt: e.target.value }))}
                className="gb-input px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Discount Type
              </label>
              <select
                value={form.discountType}
                onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value }))}
                className="gb-input px-3.5 py-2.5 text-sm"
              >
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed Amount (৳)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                {form.discountType === 'percent' ? 'Discount (%)' : 'Discount (৳)'}
              </label>
              <input
                type="number"
                min="1"
                max={form.discountType === 'percent' ? '90' : '5000'}
                required
                value={form.discountValue}
                onChange={(e) => setForm((p) => ({ ...p, discountValue: e.target.value }))}
                className="gb-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Max Cap (৳, 0 = none)
              </label>
              <input
                type="number"
                min="0"
                disabled={form.discountType === 'fixed'}
                value={form.discountType === 'fixed' ? '0' : form.maxDiscountAmount}
                onChange={(e) =>
                  setForm((p) => ({ ...p, maxDiscountAmount: e.target.value }))
                }
                className="gb-input px-3.5 py-2.5 text-sm disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Min Order Amount (৳)
              </label>
              <input
                type="number"
                min="0"
                value={form.minOrderAmount}
                onChange={(e) =>
                  setForm((p) => ({ ...p, minOrderAmount: e.target.value }))
                }
                className="gb-input px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Usage Limit (0 = ∞)
              </label>
              <input
                type="number"
                min="0"
                value={form.usageLimit}
                onChange={(e) => setForm((p) => ({ ...p, usageLimit: e.target.value }))}
                className="gb-input px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-ink">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublic}
                  onChange={(e) => setForm((p) => ({ ...p, isPublic: e.target.checked }))}
                  className="accent-earthy w-4 h-4"
                />
                Show inside Customer Checkout promo list
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.notifyCustomers}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, notifyCustomers: e.target.checked }))
                  }
                  className="accent-olive w-4 h-4"
                />
                Send instant notification to all customers
              </label>
            </div>

            <button type="submit" disabled={submitting} className="gb-btn-primary text-xs py-2.5 px-5">
              {submitting ? (
                <>
                  <ButtonSpinner />
                  Creating Coupon...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Create Coupon
                </>
              )}
            </button>
          </div>
        </form>
      </motion.section>

      {/* Active & Past Coupons List */}
      {loading ? (
        <DashboardSkeleton />
      ) : coupons.length === 0 ? (
        <EmptyState
          type="transactions"
          title="No coupons created yet"
          description="Create your first promo code above to reward GreenBasket shoppers."
        />
      ) : (
        <div className="bg-warm-card border border-sand-border rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-beige/55 border-b border-sand-border text-[11px] font-bold uppercase tracking-wider text-muted">
                  <th className="py-3.5 px-5">Code & Title</th>
                  <th className="py-3.5 px-5">Discount</th>
                  <th className="py-3.5 px-5">Rules</th>
                  <th className="py-3.5 px-5">Usage</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border/70 text-sm">
                {coupons.map((c) => {
                  const expired = new Date(c.expiresAt).getTime() < Date.now();
                  return (
                    <tr key={c._id} className="hover:bg-beige/25 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-earthy bg-beige px-2.5 py-1 rounded-lg border border-sand-border text-xs">
                            {c.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(c.code)}
                            aria-label={`Copy ${c.code}`}
                            className="p-1 text-muted hover:text-earthy cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-muted mt-1">{c.title}</p>
                      </td>
                      <td className="py-3.5 px-5 font-bold text-burnt">
                        {c.discountType === 'percent'
                          ? `${c.discountValue}% OFF`
                          : `৳${c.discountValue} OFF`}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-muted space-y-0.5">
                        <p>
                          Min Order: <strong className="text-ink">৳{c.minOrderAmount}</strong>
                        </p>
                        <p>
                          Expires:{' '}
                          <strong className={expired ? 'text-red-700' : 'text-ink'}>
                            {new Date(c.expiresAt).toLocaleDateString()}
                          </strong>
                        </p>
                      </td>
                      <td className="py-3.5 px-5 text-xs font-semibold text-ink">
                        {c.usedCount} / {c.usageLimit > 0 ? c.usageLimit : 'Unlimited'}
                      </td>
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(c)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                            c.isActive && !expired
                              ? 'bg-olive-tint text-olive border border-olive/25'
                              : 'bg-beige text-muted border border-sand-border'
                          }`}
                        >
                          {expired ? 'Expired' : c.isActive ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={!c.isActive || expired || broadcastingId === c._id}
                            onClick={() => handleBroadcast(c)}
                            title="Send promo notification to all customers"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-olive-tint text-olive border border-olive/25 hover:bg-olive hover:text-warm-card disabled:opacity-45 transition-colors cursor-pointer"
                          >
                            {broadcastingId === c._id ? (
                              <Bell className="w-3.5 h-3.5 animate-pulse" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            Notify
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c)}
                            aria-label={`Delete ${c.code}`}
                            className="p-2 rounded-xl border border-sand-border text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
