import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Edit3, Trash2, Plus, X } from 'lucide-react';
import api, { getErrorMessage } from '../../../lib/api';
import { GROCERY_CATEGORIES } from '../../../constants/catalog';
import { ButtonSpinner, DashboardSkeleton } from '../../../components/common/LoadingScreen';
import EmptyState from '../../../components/common/EmptyState';
import UnitSelector from '../../../components/dashboard/UnitSelector';
import ProductImagesInput from '../../../components/dashboard/ProductImagesInput';

export default function MyStoreProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/manager/products');
      setProducts(data?.products || data?.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load store products.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete = async (product) => {
    const id = product._id || product.id;
    try {
      await api.delete(`/manager/products/${id}`);
      toast.success(`"${product.name}" removed from your store.`);
      await loadProducts();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete product.'));
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;

    const cleanImages = (editing.images || []).map((img) => img.trim()).filter(Boolean);
    if (cleanImages.length === 0) {
      toast.error('At least 1 primary product image is required.');
      return;
    }

    const id = editing._id || editing.id;
    setSaving(true);
    try {
      await api.patch(`/manager/products/${id}`, {
        name: editing.name,
        category: editing.category,
        description: editing.description,
        unit: editing.unit,
        regularPrice: Number(editing.regularPrice),
        discountedPrice: Number(editing.discountedPrice || 0),
        stockQuantity: Number(editing.stockQuantity),
        image: cleanImages[0],
        images: cleanImages,
      });
      toast.success('Product updated successfully.');
      setEditing(null);
      await loadProducts();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update product.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-earthy">My Store Products</h2>
          <p className="text-xs text-muted">
            Manage inventory, pricing, and details strictly for your assigned store.
          </p>
        </div>
        <Link to="/dashboard/manager/add-product" className="gb-btn-primary text-sm">
          <Plus className="w-4 h-4" />
          Add New Product
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          type="products"
          title="Your store has no products yet"
          description="Add your first grocery product so customers can discover and order from your store."
          actionLabel="Add Product"
          actionTo="/dashboard/manager/add-product"
        />
      ) : (
        <div className="bg-warm-card border border-sand-border rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-beige/55 border-b border-sand-border text-[11px] font-bold uppercase tracking-wider text-muted">
                  <th className="py-3.5 px-5">Product</th>
                  <th className="py-3.5 px-5">Category</th>
                  <th className="py-3.5 px-5">Unit</th>
                  <th className="py-3.5 px-5">Price</th>
                  <th className="py-3.5 px-5">Stock</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border/70 text-sm">
                {products.map((p) => {
                  const id = p._id || p.id;
                  const reg = Number(p.regularPrice ?? p.price ?? 0);
                  const disc = Number(p.discountedPrice ?? 0);
                  const stock = Number(p.stockQuantity ?? 0);
                  const photoCount = Array.isArray(p.images) && p.images.length > 0 ? p.images.length : 1;

                  return (
                    <tr key={id} className="hover:bg-beige/30 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-11 h-11 rounded-xl object-cover bg-beige/60 shrink-0 border border-sand-border"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-ink truncate max-w-52">
                              {p.name}
                            </p>
                            <p className="text-xs text-muted">
                              {p.storeName} · {photoCount} {photoCount === 1 ? 'photo' : 'photos'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-xs font-medium text-muted">
                        {p.category}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-ink font-medium">{p.unit}</td>
                      <td className="py-3.5 px-5">
                        <span className="font-bold text-earthy">
                          ৳{(disc > 0 && disc < reg ? disc : reg).toFixed(2)}
                        </span>
                        {disc > 0 && disc < reg && (
                          <span className="ml-1.5 text-xs text-muted/70 line-through">
                            ৳{reg.toFixed(2)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            stock <= 0
                              ? 'bg-red-100 text-red-700'
                              : stock <= 5
                              ? 'bg-burnt-tint text-earthy border border-burnt/25'
                              : 'bg-olive-tint text-olive border border-olive/25'
                          }`}
                        >
                          {stock} left
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const gallery =
                                Array.isArray(p.images) && p.images.length > 0
                                  ? [p.images[0] || '', p.images[1] || '', p.images[2] || '']
                                  : [p.image || '', '', ''];
                              setEditing({
                                ...p,
                                regularPrice: p.regularPrice ?? p.price ?? 0,
                                discountedPrice: p.discountedPrice ?? 0,
                                stockQuantity: p.stockQuantity ?? 0,
                                images: gallery,
                              });
                            }}
                            className="p-2 rounded-lg border border-sand-border text-earthy hover:bg-beige/70 cursor-pointer"
                            aria-label="Edit product"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                            aria-label="Delete product"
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

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-[#0F3D2E]/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-warm-card rounded-3xl border border-sand-border max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xl font-bold text-earthy">Edit Product</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-beige/70 text-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))}
                  className="gb-input px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Category</label>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))}
                    className="gb-input px-3.5 py-2.5 text-sm"
                  >
                    {GROCERY_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Unit</label>
                  <UnitSelector
                    value={editing.unit}
                    onChange={(nextUnit) => setEditing((p) => ({ ...p, unit: nextUnit }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Price (৳)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={editing.regularPrice}
                    onChange={(e) => setEditing((p) => ({ ...p, regularPrice: e.target.value }))}
                    className="gb-input px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Discounted (৳)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editing.discountedPrice}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, discountedPrice: e.target.value }))
                    }
                    className="gb-input px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editing.stockQuantity}
                    onChange={(e) => setEditing((p) => ({ ...p, stockQuantity: e.target.value }))}
                    className="gb-input px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <ProductImagesInput
                images={editing.images || [editing.image || '', '', '']}
                onChange={(nextImages) => setEditing((p) => ({ ...p, images: nextImages }))}
              />

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editing.description || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))}
                  className="gb-input px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="gb-btn-secondary text-sm py-2"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="gb-btn-primary text-sm py-2">
                {saving ? (
                  <>
                    <ButtonSpinner />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
