import { motion } from 'framer-motion';

export default function StatCard({ label, value, subtitle, icon: Icon, tone = 'olive' }) {
  const toneStyles = {
    olive: 'bg-olive-tint text-olive border border-olive/20',
    emerald: 'bg-olive-tint text-olive border border-olive/20',
    amber: 'bg-burnt-tint text-burnt border border-burnt/25',
    red: 'bg-red-50 text-red-700 border border-red-200',
    slate: 'bg-beige/75 text-earthy border border-sand-border',
  };

  const accentBar = {
    olive: 'bg-olive',
    emerald: 'bg-olive',
    amber: 'bg-burnt',
    red: 'bg-red-600',
    slate: 'bg-earthy',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="relative bg-warm-card border border-sand-border rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-[0_4px_18px_-6px_rgba(112,66,31,0.08)] hover:shadow-[0_12px_26px_-8px_rgba(112,66,31,0.14)] transition-shadow overflow-hidden"
    >
      <span
        className={`absolute top-0 left-0 right-0 h-1 ${accentBar[tone] || accentBar.olive}`}
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-2.5 pt-0.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted leading-snug">
          {label}
        </p>
        {Icon && (
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              toneStyles[tone] || toneStyles.olive
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div>
        <p className="font-heading text-2xl sm:text-[1.75rem] font-bold text-earthy leading-none tracking-tight">
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-muted mt-1.5 leading-snug">{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
}
