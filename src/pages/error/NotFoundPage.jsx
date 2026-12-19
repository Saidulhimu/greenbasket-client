import { Link } from 'react-router-dom';
import { Home, LayoutDashboard, SearchX } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated, getDashboardPath } = useAuth();

  return (
    <div className="min-h-[75vh] gb-container flex flex-col items-center justify-center text-center py-16">
      <div className="w-16 h-16 rounded-2xl bg-olive-tint text-olive border border-olive/20 flex items-center justify-center mb-5">
        <SearchX className="w-8 h-8" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-burnt">Error 404</p>
      <h1 className="font-heading text-3xl sm:text-5xl font-bold text-earthy mt-2">
        Aisle Not Found
      </h1>
      <p className="text-sm sm:text-base text-muted max-w-md mt-3 leading-relaxed">
        The GreenBasket page you are looking for does not exist or may have moved.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
        <Link to="/" className="gb-btn-primary text-sm">
          <Home className="w-4 h-4" />
          Back to Homepage
        </Link>
        {isAuthenticated && (
          <Link to={getDashboardPath()} className="gb-btn-secondary text-sm">
            <LayoutDashboard className="w-4 h-4" />
            Go to Dashboard
          </Link>
        )}
      </div>
    </div>
  );
}
