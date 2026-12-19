export default function StatCard({ label, value, subtitle, icon: Icon, tone = 'olive' }) {
  const toneStyles = {
    olive: 'bg-olive-tint text-olive border border-olive/20',
    emerald: 'bg-olive-tint text-olive border border-olive/20',
    amber: 'bg-burnt-tint text-burnt border border-burnt/25',
    red: 'bg-red-50 text-red-700 border border-red-200',
    slate: 'bg-beige/70 text-earthy border border-sand-border',
  };

  return (
    <div className="bg-warm-card border border-sand-border rounded-2xl p-5 flex items-start justify-between gap-3 shadow-[0_3px_14px_rgba(112,66,31,0.05)]">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted truncate">
          {label}
        </p>
        <p className="font-heading text-2xl sm:text-3xl font-bold text-earthy mt-1.5">
          {value}
        </p>
        {subtitle && <p className="text-xs text-muted mt-1 truncate">{subtitle}</p>}
      </div>
      {Icon && (
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            toneStyles[tone] || toneStyles.olive
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
