import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Store, ShieldCheck, ShieldOff } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';

export default function ManageManagers() {
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');

  const fetchManagers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/managers');
      setManagers(data?.managers || data?.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load store managers.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagers();
  }, []);

  const toggleStatus = async (manager) => {
    const id = manager._id || manager.id;
    const nextStatus = manager.status === 'active' ? 'inactive' : 'active';
    setUpdatingId(id);
    try {
      await api.patch(`/admin/managers/${id}/status`, { status: nextStatus });
      setManagers((prev) =>
        prev.map((m) => ((m._id || m.id) === id ? { ...m, status: nextStatus } : m))
      );
      toast.success(
        `${manager.name} is now ${nextStatus === 'active' ? 'Active' : 'Deactivated'}.`
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update manager status.'));
    } finally {
      setUpdatingId('');
    }
  };

  if (loading) return <DashboardSkeleton />;

  if (managers.length === 0) {
    return (
      <EmptyState
        type="orders"
        title="No Store Managers registered"
        description="Once store managers sign up on GreenBasket, they will appear here for account review."
      />
    );
  }

  return (
    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0F3D2E]">
            Registered Store Managers
          </h2>
          <p className="text-xs text-[#57534E]">
            Activate or deactivate store manager accounts across the platform.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#0F3D2E]">
          {managers.length} Managers
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FAF9F6] border-b border-stone-200 text-[11px] font-bold uppercase tracking-wider text-[#57534E]">
              <th className="py-3.5 px-6">Manager</th>
              <th className="py-3.5 px-6">Assigned Store</th>
              <th className="py-3.5 px-6">Account Status</th>
              <th className="py-3.5 px-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-sm">
            {managers.map((m) => {
              const id = m._id || m.id;
              const isActive = m.status !== 'inactive';
              return (
                <tr key={id} className="hover:bg-[#FAF9F6]/60">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          m.photoURL ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            m.name || 'M'
                          )}&background=0F3D2E&color=fff`
                        }
                        alt={m.name}
                        className="w-9 h-9 rounded-xl object-cover bg-stone-100"
                      />
                      <div>
                        <p className="font-semibold text-[#1C1917]">{m.name}</p>
                        <p className="text-xs text-[#57534E]">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E]">
                      <Store className="w-4 h-4 text-[#16A34A]" />
                      {m.storeName || 'Unassigned Store'}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      type="button"
                      disabled={updatingId === id}
                      onClick={() => toggleStatus(m)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                          : 'bg-emerald-50 text-[#0F3D2E] hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      {isActive ? (
                        <>
                          <ShieldOff className="w-3.5 h-3.5" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Activate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
