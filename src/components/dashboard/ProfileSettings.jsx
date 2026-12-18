import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save, User, Mail, Image as ImageIcon, Phone, MapPin, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../lib/api';
import { ButtonSpinner } from '../common/LoadingScreen';

export default function ProfileSettings({ showStoreField = false }) {
  const { user, updateProfile } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    photoURL: user?.photoURL || '',
    phone: user?.phone || '',
    address: user?.address || '',
    storeName: user?.storeName || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        photoURL: form.photoURL.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        ...(showStoreField ? { storeName: form.storeName.trim() } : {}),
      });
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-5 shadow-xs">
        <img
          src={
            form.photoURL ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              form.name || 'User'
            )}&background=0F3D2E&color=fff&size=128`
          }
          alt={form.name}
          className="w-20 h-20 rounded-2xl object-cover border border-stone-200 bg-stone-100"
        />
        <div className="text-center sm:text-left">
          <h2 className="font-heading text-2xl font-bold text-[#0F3D2E]">{user?.name}</h2>
          <p className="text-sm text-[#57534E]">{user?.email}</p>
          <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-[#16A34A] border border-emerald-200">
            {user?.role === 'store_manager' ? 'Store Manager' : user?.role}
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs"
      >
        <h3 className="font-heading text-xl font-bold text-[#0F3D2E]">Personal Information</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-stone-100 border border-stone-200 text-sm text-stone-500 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Contact Phone
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+880 1700-000000"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Photo URL</label>
            <div className="relative">
              <ImageIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={form.photoURL}
                onChange={(e) => setForm((p) => ({ ...p, photoURL: e.target.value }))}
                placeholder="https://example.com/avatar.jpg"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>
        </div>

        {showStoreField && (
          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Assigned Store Name
            </label>
            <div className="relative">
              <Store className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.storeName}
                onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
                placeholder="Your Grocery Store Name"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Address</label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="House, Road, Area, City"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="gb-btn-primary text-sm">
          {saving ? (
            <>
              <ButtonSpinner />
              Saving Changes...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Update Profile
            </>
          )}
        </button>
      </form>
    </div>
  );
}
