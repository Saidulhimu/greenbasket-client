import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../../lib/api';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

export default function ManageTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadTx = async () => {
      setLoading(true);
      try {
        const query =
          statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
        const { data } = await api.get(`/admin/transactions${query}`);
        if (!active) return;
        setTransactions(data?.transactions || data?.data || []);
      } catch (err) {
        if (!active) return;
        toast.error(getErrorMessage(err, 'Failed to load payment transactions.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTx();
    return () => {
      active = false;
    };
  }, [statusFilter]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0F3D2E]">
            Payment Transactions
          </h2>
          <p className="text-xs text-[#57534E]">
            Inspect all online & cash payment records across orders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['All', 'Paid', 'Unpaid', 'Failed'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#0F3D2E] text-white'
                  : 'bg-[#FAF9F6] border border-stone-200 text-[#57534E] hover:border-[#0F3D2E]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : transactions.length === 0 ? (
        <EmptyState
          type="transactions"
          title="No payment transactions available"
          description={
            statusFilter === 'All'
              ? 'No customer payments have been recorded yet.'
              : `No transactions matched the "${statusFilter}" payment status.`
          }
          actionLabel={statusFilter !== 'All' ? 'Show All Transactions' : undefined}
          onAction={statusFilter !== 'All' ? () => setStatusFilter('All') : undefined}
        />
      ) : (
        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-stone-200 text-[11px] font-bold uppercase tracking-wider text-[#57534E]">
                  <th className="py-3.5 px-6">Transaction ID</th>
                  <th className="py-3.5 px-6">Order Number</th>
                  <th className="py-3.5 px-6">Customer</th>
                  <th className="py-3.5 px-6">Amount</th>
                  <th className="py-3.5 px-6">Payment Status</th>
                  <th className="py-3.5 px-6">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {transactions.map((tx) => {
                  const isPaid = tx.paymentStatus === 'Paid';
                  const isFailed = tx.paymentStatus === 'Failed';
                  return (
                    <tr key={tx._id || tx.transactionId} className="hover:bg-[#FAF9F6]/60">
                      <td className="py-4 px-6 font-mono text-xs font-semibold text-[#0F3D2E]">
                        {tx.transactionId || 'N/A'}
                      </td>
                      <td className="py-4 px-6 font-semibold text-[#1C1917]">
                        {tx.orderNumber}
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-medium text-[#1C1917]">{tx.customerName || 'Customer'}</p>
                        <p className="text-xs text-[#57534E]">{tx.customerEmail}</p>
                      </td>
                      <td className="py-4 px-6 font-bold text-[#0F3D2E]">
                        ৳{Number(tx.amount || 0).toFixed(2)}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-800'
                              : isFailed
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {tx.paymentStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-[#57534E]">
                        {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : '-'}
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
