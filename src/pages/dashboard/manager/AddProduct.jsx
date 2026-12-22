import { useState } from 'react';
import toast from 'react-hot-toast';
import { Lock, PlusCircle, Store } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { GROCERY_CATEGORIES } from '../../../constants/catalog';
import { ButtonSpinner } from '../../../components/common/LoadingScreen';
import UnitSelector from '../../../components/dashboard/UnitSelector';
import ProductImagesInput from '../../../components/dashboard/ProductImagesInput';

export default function AddProduct() {
  const { user } = useAuth();
  const fixedStoreName = user?.storeName || 'GreenBasket Store';

  const [form, setForm] = useState({
    name: '',
    category: 'Fresh Produce',
    description: '',
    regularPrice: '',
    discountedPrice: '',
    unit: '1 kg',
    stockQuantity: '',
    images: ['', '', ''],
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const regular = Number(form.regularPrice);
    const discounted = form.discountedPrice ? Number(form.discountedPrice) : 0;

    if (discounted > 0 && discounted >= regular) {
      toast.error('Discounted price must be lower than the regular price.');
      return;
    }

    const cleanImages = form.images.map((img) => img.trim()).filter(Boolean);
    if (cleanImages.length === 0) {
      toast.error('Please add at least 1 primary product image.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/manager/products', {
        name: form.name.trim(),
        category: form.category,
        storeName: fixedStoreName,
        description: form.description.trim(),
        regularPrice: regular,
        discountedPrice: discounted,
        unit: form.unit,
        stockQuantity: Number(form.stockQuantity),
        image: cleanImages[0],
        images: cleanImages,
      });
      toast.success('Product added to your store catalog!');
      setForm({
        name: '',
        category: 'Fresh Produce',
        description: '',
        regularPrice: '',
        discountedPrice: '',
        unit: '1 kg',
        stockQuantity: '',
        images: ['', '', ''],
      });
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
        className="bg-warm-card border border-sand-border rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold text-earthy">
              Add Grocery Product
            </h2>
            <p className="text-sm text-muted mt-1">
              Publish a new item directly to your assigned store inventory.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-olive bg-olive-tint border border-olive/25 px-3 py-1 rounded-full">
            <Lock className="w-3 h-3" />
            Store profile linked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Product Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., Fresh Deshi Beef (Curry Cut)"
              className="gb-input px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Grocery Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="gb-input px-3.5 py-2.5 text-sm cursor-pointer"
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
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Store Name (Fixed to Profile)
            </label>
            <div className="relative">
              <Store className="w-4 h-4 text-olive absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                readOnly
                disabled
                value={fixedStoreName}
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-beige/60 border border-sand-border text-sm font-semibold text-earthy cursor-not-allowed"
              />
              <Lock className="w-3.5 h-3.5 text-muted absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Product Unit (Select kg / gram / pcs / L)
            </label>
            <UnitSelector
              value={form.unit}
              onChange={(nextUnit) => setForm((p) => ({ ...p, unit: nextUnit }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Regular Price (৳)
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={form.regularPrice}
              onChange={(e) => setForm((p) => ({ ...p, regularPrice: e.target.value }))}
              placeholder="820"
              className="gb-input px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Discounted Price (Optional)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.discountedPrice}
              onChange={(e) => setForm((p) => ({ ...p, discountedPrice: e.target.value }))}
              placeholder="760"
              className="gb-input px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Available Stock Quantity
            </label>
            <input
              type="number"
              min="0"
              required
              value={form.stockQuantity}
              onChange={(e) => setForm((p) => ({ ...p, stockQuantity: e.target.value }))}
              placeholder="30"
              className="gb-input px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <ProductImagesInput
          images={form.images}
          onChange={(nextImages) => setForm((p) => ({ ...p, images: nextImages }))}
        />

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Product Description
          </label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Describe freshness, origin, storage notes, or packaging..."
            className="gb-input px-3.5 py-2.5 text-sm"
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
