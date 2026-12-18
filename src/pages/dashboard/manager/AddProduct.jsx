import { useState } from 'react';
import toast from 'react-hot-toast';
import { PlusCircle, Upload } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { GROCERY_CATEGORIES } from '../../../constants/catalog';
import { ButtonSpinner } from '../../../components/common/LoadingScreen';

export default function AddProduct() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    name: '',
    category: 'Fresh Produce',
    storeName: user?.storeName || '',
    description: '',
    regularPrice: '',
    discountedPrice: '',
    unit: '1 kg',
    stockQuantity: '',
    image: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error('Please upload an image under 1.5 MB or paste an image URL.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setForm((p) => ({ ...p, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const regular = Number(form.regularPrice);
    const discounted = form.discountedPrice ? Number(form.discountedPrice) : 0;

    if (discounted > 0 && discounted >= regular) {
      toast.error('Discounted price must be lower than the regular price.');
      return;
    }

    if (!form.image.trim()) {
      toast.error('Please upload a product image or provide an image URL.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/manager/products', {
        name: form.name.trim(),
        category: form.category,
        storeName: form.storeName.trim() || user?.storeName || 'GreenBasket Store',
        description: form.description.trim(),
        regularPrice: regular,
        discountedPrice: discounted,
        unit: form.unit.trim(),
        stockQuantity: Number(form.stockQuantity),
        image: form.image.trim(),
      });
      toast.success('Product added to your store catalog!');
      setForm((prev) => ({
        name: '',
        category: 'Fresh Produce',
        storeName: prev.storeName,
        description: '',
        regularPrice: '',
        discountedPrice: '',
        unit: '1 kg',
        stockQuantity: '',
        image: '',
      }));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add product.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs"
      >
        <div>
          <h2 className="font-heading text-2xl font-bold text-[#0F3D2E]">
            Add Grocery Product
          </h2>
          <p className="text-sm text-[#57534E] mt-1">
            Publish a new item directly to your assigned store inventory.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Product Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., Organic Red Tomatoes"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Grocery Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            >
              {GROCERY_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Store Name
            </label>
            <input
              type="text"
              required
              value={form.storeName}
              onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
              placeholder="Assigned Store Name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Unit (e.g., 1 kg, 500 g, 1 L, 12 pcs)
            </label>
            <input
              type="text"
              required
              value={form.unit}
              onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
              placeholder="1 kg"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Regular Price (৳)
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={form.regularPrice}
              onChange={(e) => setForm((p) => ({ ...p, regularPrice: e.target.value }))}
              placeholder="120"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Discounted Price (Optional)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.discountedPrice}
              onChange={(e) => setForm((p) => ({ ...p, discountedPrice: e.target.value }))}
              placeholder="99"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Available Stock Quantity
            </label>
            <input
              type="number"
              min="0"
              required
              value={form.stockQuantity}
              onChange={(e) => setForm((p) => ({ ...p, stockQuantity: e.target.value }))}
              placeholder="40"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#1C1917]">
            Product Image (Upload file or paste image URL)
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={form.image}
              onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
              placeholder="https://images.unsplash.com/..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
            <label className="gb-btn-secondary text-xs py-2.5 cursor-pointer shrink-0">
              <Upload className="w-4 h-4" />
              Upload Image
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
          {form.image && (
            <img
              src={form.image}
              alt="Preview"
              className="w-28 h-20 rounded-xl object-cover border border-stone-200 mt-2"
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
            Product Description
          </label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Describe freshness, origin, storage notes, or packaging..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
          />
        </div>

        <button type="submit" disabled={submitting} className="gb-btn-primary">
          {submitting ? (
            <>
              <ButtonSpinner />
              Adding Product...
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              Add Product
            </>
          )}
        </button>
      </form>
    </div>
  );
}
