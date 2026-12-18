export default function StatCard({ label, value, subtitle, icon: Icon, tone = 'emerald' }) {
  const toneStyles = {
    emerald: 'bg-emerald-50 text-[#0F3D2E]',
    amber: 'bg-amber-50 text-[#D97706]',
    red: 'bg-red-50 text-red-600',
    slate: 'bg-stone-100 text-[#1C1917]',
  };

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5 flex items-start justify-between gap-3 shadow-xs">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E] truncate">
          {label}
        </p>
        <p className="font-heading text-2xl sm:text-3xl font-bold text-[#0F3D2E] mt-1.5">
          {value}
        </p>
        {subtitle && <p className="text-xs text-[#57534E] mt-1 truncate">{subtitle}</p>}
      </div>
      {Icon && (
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            toneStyles[tone] || toneStyles.emerald
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
