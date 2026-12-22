import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Save,
  User,
  Mail,
  Image as ImageIcon,
  Phone,
  MapPin,
  Store,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../lib/api';
import { compressImageFile } from '../../utils/imageUpload';
import { ButtonSpinner } from '../common/LoadingScreen';
import UserAvatar from '../common/UserAvatar';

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
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const isUploadedDataUrl = form.photoURL.startsWith('data:image/');

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, { maxSize: 420, quality: 0.85 });
      setForm((p) => ({ ...p, photoURL: compressed }));
      toast.success('Photo ready! Click "Update Profile" to save changes.');
    } catch (err) {
      toast.error(err?.message || 'Could not process the selected image.');
    } finally {
      setUploadingPhoto(false);
    }
  };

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
      <div className="bg-warm-card border border-sand-border rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative group">
            <UserAvatar
              src={form.photoURL}
              name={form.name}
              className="w-20 h-20 rounded-2xl border border-sand-border text-xl"
            />
          </div>
          <div className="text-center sm:text-left">
            <h2 className="font-heading text-2xl font-bold text-earthy">{user?.name}</h2>
            <p className="text-sm text-muted">{user?.email}</p>
            <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-olive-tint text-olive border border-olive/25">
              {user?.role === 'store_manager' ? 'Store Manager' : user?.role}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center sm:justify-end gap-2">
          <label className="gb-btn-secondary text-xs py-2.5 px-4 cursor-pointer">
            <Upload className="w-4 h-4 text-olive" />
            {uploadingPhoto ? 'Uploading...' : 'Upload From Device'}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
          {form.photoURL && (
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, photoURL: '' }))}
              aria-label="Clear profile photo"
              className="p-2.5 rounded-xl border border-sand-border bg-cream text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-warm-card border border-sand-border rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs"
      >
        <h3 className="font-heading text-xl font-bold text-earthy">Personal Information</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-beige/60 border border-sand-border text-sm text-muted cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Contact Phone
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+880 1700-000000"
                className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Profile Photo (Upload or Paste URL)
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <ImageIcon className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={isUploadedDataUrl ? '' : form.photoURL}
                  onChange={(e) => setForm((p) => ({ ...p, photoURL: e.target.value }))}
                  placeholder={
                    isUploadedDataUrl
                      ? 'Uploaded image attached (or paste new URL)'
                      : 'https://example.com/avatar.jpg'
                  }
                  className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
              <label className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-sand-border bg-cream hover:bg-beige/70 text-xs font-semibold text-earthy cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-olive" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {showStoreField && (
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Assigned Store Name
            </label>
            <div className="relative">
              <Store className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.storeName}
                onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
                placeholder="Your Grocery Store Name"
                className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">Address</label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-muted absolute left-3.5 top-3.5" />
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="House, Road, Area, City"
              className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <button type="submit" disabled={saving || uploadingPhoto} className="gb-btn-primary text-sm">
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
