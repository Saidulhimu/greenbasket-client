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
    <div className="bg-warm-card border border-dashed border-sand-border rounded-2xl px-6 py-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto shadow-xs">
      <div className="w-14 h-14 rounded-2xl bg-olive-tint text-olive flex items-center justify-center mb-4 border border-olive/15">
        <Icon className="w-7 h-7" strokeWidth={1.75} />
      </div>
      <h3 className="font-heading text-xl font-bold text-earthy">{title}</h3>
      <p className="text-sm text-muted mt-2 max-w-md leading-relaxed">{description}</p>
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
