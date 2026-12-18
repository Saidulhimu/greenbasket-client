import { motion } from 'framer-motion';

export function LoadingScreen({ message = 'Preparing your fresh market...' }) {
  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col items-center text-center"
      >
        <div className="relative h-16 w-16 rounded-2xl bg-[#0F3D2E] flex items-center justify-center shadow-lg mb-5">
          <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 text-white" aria-hidden="true">
            <path
              d="M7 15H29L27 26.2C26.7 27.8 25.3 29 23.7 29H12.3C10.7 29 9.3 27.8 9 26.2L7 15Z"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M12.5 15L15.8 8.5M23.5 15L20.2 8.5"
              stroke="#4ADE80"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path d="M5 15H31" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <span className="absolute -inset-1.5 rounded-3xl border-2 border-[#16A34A]/30 border-t-[#16A34A] animate-spin" />
        </div>
        <h2 className="font-heading text-xl font-bold text-[#0F3D2E]">GreenBasket</h2>
        <p className="text-sm text-[#57534E] mt-1">{message}</p>
      </motion.div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col h-full animate-pulse">
      <div className="aspect-[4/3] bg-stone-200/80 w-full" />
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="h-4 w-20 bg-stone-200 rounded-full" />
          <div className="h-4 w-16 bg-stone-200 rounded-full" />
        </div>
        <div className="h-5 w-3/4 bg-stone-200 rounded" />
        <div className="h-3.5 w-1/2 bg-stone-200 rounded" />
        <div className="mt-auto pt-3 flex items-center justify-between">
          <div className="h-6 w-20 bg-stone-200 rounded" />
          <div className="h-9 w-28 bg-stone-200 rounded-xl" />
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
          <div key={idx} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
            <div className="h-4 w-24 bg-stone-200 rounded" />
            <div className="h-8 w-20 bg-stone-200 rounded" />
            <div className="h-3 w-32 bg-stone-200 rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-200 rounded-2xl p-6 h-72" />
        <div className="bg-white border border-stone-200 rounded-2xl p-6 h-72" />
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
