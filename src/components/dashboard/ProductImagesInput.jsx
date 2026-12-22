import toast from 'react-hot-toast';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

const SLOT_LABELS = [
  { title: 'Primary Image (Required)', badge: 'Cover', required: true },
  { title: 'Gallery Image 2 (Optional)', badge: 'View 2', required: false },
  { title: 'Gallery Image 3 (Optional)', badge: 'View 3', required: false },
];

export default function ProductImagesInput({ images = ['', '', ''], onChange }) {
  const padded = [images[0] || '', images[1] || '', images[2] || ''];

  const updateSlot = (idx, nextVal) => {
    const copy = [...padded];
    copy[idx] = nextVal;
    onChange(copy);
  };

  const handleFileUpload = (idx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error('Please upload an image under 1.5 MB or paste an image URL.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        updateSlot(idx, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-ink">
          Product Images (1st required · add up to 3 photos for gallery)
        </label>
        <span className="text-[11px] font-medium text-olive">
          {padded.filter((s) => s.trim()).length} / 3 added
        </span>
      </div>

      <div className="space-y-2.5">
        {SLOT_LABELS.map((slot, idx) => {
          const val = padded[idx];
          return (
            <div
              key={slot.badge}
              className="p-3 rounded-2xl bg-cream border border-sand-border space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-earthy flex items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] ${
                      slot.required
                        ? 'bg-earthy text-warm-card'
                        : 'bg-beige text-earthy'
                    }`}
                  >
                    {slot.badge}
                  </span>
                  {slot.title}
                </span>
                {val && (
                  <button
                    type="button"
                    onClick={() => updateSlot(idx, '')}
                    className="text-[11px] font-semibold text-red-700 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    Remove
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                {val ? (
                  <img
                    src={val}
                    alt={`${slot.badge} preview`}
                    className="w-14 h-11 rounded-xl object-cover border border-sand-border bg-beige shrink-0"
                  />
                ) : (
                  <div className="w-14 h-11 rounded-xl border border-dashed border-sand-border bg-beige/40 flex items-center justify-center text-muted shrink-0">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                )}

                <input
                  type="text"
                  required={slot.required && !val}
                  value={val}
                  onChange={(e) => updateSlot(idx, e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="gb-input flex-1 px-3 py-2 text-xs bg-warm-card"
                />

                <label className="gb-btn-secondary text-xs py-2 px-3 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(idx, e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
