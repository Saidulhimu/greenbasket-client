import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Package,
  PackageCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { ORDER_STATUS_OPTIONS } from '../../constants/catalog';

export const ORDER_STATUS_META = {
  pending: {
    label: 'Pending',
    short: 'Pending',
    hint: 'Awaiting store review',
    icon: Clock,
    pill: 'bg-burnt-tint text-earthy border border-burnt/30',
    dot: 'bg-burnt',
    next: 'confirm',
    nextLabel: 'Confirm Order',
  },
  confirm: {
    label: 'Confirmed',
    short: 'Confirmed',
    hint: 'Accepted by store manager',
    icon: CheckCircle2,
    pill: 'bg-olive-tint text-olive border border-olive/30',
    dot: 'bg-olive',
    next: 'Processing',
    nextLabel: 'Start Processing',
  },
  Processing: {
    label: 'Processing',
    short: 'Processing',
    hint: 'Picking & packing groceries',
    icon: Package,
    pill: 'bg-[#FFF4EB] text-[#C2410C] border border-[#FDBA74]',
    dot: 'bg-[#F97316]',
    next: 'Ready for Delivery',
    nextLabel: 'Mark Ready',
  },
  'Ready for Delivery': {
    label: 'Ready for Delivery',
    short: 'Ready',
    hint: 'Packed & waiting for rider',
    icon: PackageCheck,
    pill: 'bg-beige text-earthy border border-earthy/30',
    dot: 'bg-earthy',
    next: 'Out for Delivery',
    nextLabel: 'Dispatch Rider',
  },
  'Out for Delivery': {
    label: 'Out for Delivery',
    short: 'On the Way',
    hint: 'Heading to customer doorstep',
    icon: Truck,
    pill: 'bg-burnt text-white border border-burnt shadow-xs',
    dot: 'bg-burnt',
    next: 'Delivered',
    nextLabel: 'Mark Delivered',
  },
  Delivered: {
    label: 'Delivered',
    short: 'Delivered',
    hint: 'Completed & handed over',
    icon: CheckCircle2,
    pill: 'bg-olive text-warm-card border border-olive shadow-xs',
    dot: 'bg-olive',
    next: null,
    nextLabel: null,
  },
  cancel: {
    label: 'Cancelled',
    short: 'Cancelled',
    hint: 'Order cancelled',
    icon: XCircle,
    pill: 'bg-red-100 text-red-700 border border-red-200',
    dot: 'bg-red-600',
    next: null,
    nextLabel: null,
  },
};

const DELIVERY_FLOW = [
  'pending',
  'confirm',
  'Processing',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
];

export function OrderStatusBadge({ status = 'pending', size = 'md' }) {
  const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending;
  const Icon = meta.icon;
  const sizeClass = size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap ${sizeClass} ${meta.pill}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}

export function OrderStatusPicker({ value = 'pending', disabled = false, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const currentMeta = ORDER_STATUS_META[value] || ORDER_STATUS_META.pending;
  const CurrentIcon = currentMeta.icon;

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-55 ${currentMeta.pill}`}
      >
        <CurrentIcon className="w-3.5 h-3.5 shrink-0" />
        <span>{currentMeta.label}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-60 bg-warm-card border border-sand-border rounded-2xl shadow-2xl p-1.5 z-40">
          <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
            Update Order Stage
          </p>
          <div className="space-y-0.5">
            {ORDER_STATUS_OPTIONS.map((statusKey) => {
              const meta = ORDER_STATUS_META[statusKey] || ORDER_STATUS_META.pending;
              const ItemIcon = meta.icon;
              const selected = statusKey === value;

              return (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (statusKey !== value) {
                      onChange(statusKey);
                    }
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                    selected ? 'bg-beige/80 text-earthy' : 'hover:bg-cream text-ink'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dot}`} />
                    <ItemIcon className="w-3.5 h-3.5 text-earthy shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold leading-none">{meta.label}</p>
                      <p className="text-[10px] text-muted mt-0.5 truncate">{meta.hint}</p>
                    </div>
                  </div>
                  {selected && <Check className="w-3.5 h-3.5 text-olive shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function OrderProgressTracker({ status = 'pending' }) {
  if (status === 'cancel') {
    return (
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
        <XCircle className="w-4 h-4 shrink-0" />
        <span>This order was cancelled. Stock items have been released back to the store.</span>
      </div>
    );
  }

  const currentIdx = Math.max(0, DELIVERY_FLOW.indexOf(status));

  return (
    <div className="w-full">
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {DELIVERY_FLOW.map((stepKey, idx) => {
          const meta = ORDER_STATUS_META[stepKey];
          const Icon = meta.icon;
          const completed = idx < currentIdx;
          const active = idx === currentIdx;

          return (
            <div
              key={stepKey}
              className={`rounded-xl px-2.5 py-2 border text-center flex flex-col items-center justify-center transition-colors ${
                active
                  ? 'bg-earthy text-warm-card border-earthy shadow-xs'
                  : completed
                  ? 'bg-olive-tint text-olive border-olive/30'
                  : 'bg-cream text-muted/75 border-sand-border'
              }`}
            >
              <Icon className="w-3.5 h-3.5 mb-1" />
              <span className="text-[10px] font-bold leading-tight">{meta.short}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
