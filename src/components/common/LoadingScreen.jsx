import { motion } from 'framer-motion';

export function LoadingScreen({ message = 'Preparing your fresh market...' }) {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col items-center text-center"
      >
        <div className="relative h-20 w-20 rounded-2xl bg-surface border border-border flex items-center justify-center shadow-lg mb-5 p-2.5">
          <img
            src="/greenbasket-logo.svg"
            alt="GreenBasket"
            className="w-full h-full object-contain"
          />
          <span className="absolute -inset-1.5 rounded-3xl border-2 border-emerald/25 border-t-emerald animate-spin" />
        </div>
        <h2 className="font-heading text-xl font-bold text-earthy">GreenBasket</h2>
        <p className="text-sm text-muted mt-1">{message}</p>
      </motion.div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-warm-card rounded-2xl border border-sand-border overflow-hidden flex flex-col h-full animate-pulse">
      <div className="aspect-[4/3] bg-beige/80 w-full" />
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="h-4 w-20 bg-beige rounded-full" />
          <div className="h-4 w-16 bg-beige rounded-full" />
        </div>
        <div className="h-5 w-3/4 bg-beige rounded" />
        <div className="h-3.5 w-1/2 bg-beige rounded" />
        <div className="mt-auto pt-3 flex items-center justify-between">
          <div className="h-6 w-20 bg-beige rounded" />
          <div className="h-9 w-28 bg-beige rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="bg-warm-card border border-sand-border rounded-2xl p-5 space-y-3">
            <div className="h-4 w-24 bg-beige rounded" />
            <div className="h-8 w-20 bg-beige rounded" />
            <div className="h-3 w-32 bg-beige rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-warm-card border border-sand-border rounded-2xl p-6 h-72" />
        <div className="bg-warm-card border border-sand-border rounded-2xl p-6 h-72" />
      </div>
    </div>
  );
}

export function ButtonSpinner({ className = 'w-4 h-4' }) {
  return (
    <span
      className={`inline-block rounded-full border-2 border-current border-t-transparent animate-spin ${className}`}
      aria-hidden="true"
    />
  );
}
