import { Link } from 'react-router-dom';
import { PackageOpen, SearchX, ShoppingCart, Receipt, ClipboardList } from 'lucide-react';

const ICON_MAP = {
  products: PackageOpen,
  search: SearchX,
  cart: ShoppingCart,
  transactions: Receipt,
  orders: ClipboardList,
};

export default function EmptyState({
  type = 'products',
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  const Icon = ICON_MAP[type] || PackageOpen;

  return (
    <div className="bg-white border border-dashed border-stone-300 rounded-2xl px-6 py-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto">
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#0F3D2E] flex items-center justify-center mb-4">
        <Icon className="w-7 h-7" strokeWidth={1.75} />
      </div>
      <h3 className="font-heading text-xl font-bold text-[#0F3D2E]">{title}</h3>
      <p className="text-sm text-[#57534E] mt-2 max-w-md leading-relaxed">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="gb-btn-primary mt-6 text-sm">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button type="button" onClick={onAction} className="gb-btn-primary mt-6 text-sm">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
