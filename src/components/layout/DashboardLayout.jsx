import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Home, ShoppingBag, ShoppingCart } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import UserAvatar from '../common/UserAvatar';
import { DashboardSkeleton } from '../common/LoadingScreen';
import NotificationBell from '../dashboard/NotificationBell';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import GroceryAssistant from '../assistant/GroceryAssistant';

export default function DashboardLayout({ title, navItems = [] }) {
  const { user, logout } = useAuth();
  const { cartCount, openDrawer } = useCart();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderNavLinks = (onSelect) => (
    <nav className="space-y-1.5 flex-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onSelect}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-earthy text-warm-card shadow-xs'
                  : 'text-muted hover:bg-beige/70 hover:text-earthy'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen w-full bg-cream text-ink flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-warm-card border-r border-sand-border p-4 sticky top-0 h-screen shrink-0">
        <div className="pb-5 border-b border-sand-border">
          <BrandLogo to="/" />
        </div>

        <div className="my-5 px-3 py-3 rounded-2xl bg-beige/65 border border-sand-border flex items-center gap-3">
          <UserAvatar
            src={user?.photoURL}
            name={user?.name || 'Member'}
            className="w-10 h-10 rounded-xl"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink truncate">{user?.name}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-olive">
              {user?.role === 'store_manager' ? 'Store Manager' : user?.role}
            </p>
          </div>
        </div>

        {renderNavLinks()}

        <div className="pt-4 border-t border-sand-border space-y-1.5">
          <Link
            to="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-muted hover:bg-beige/70 hover:text-earthy"
          >
            <Home className="w-4 h-4 text-olive" />
            Back to Home
          </Link>
          <Link
            to="/shop"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-muted hover:bg-beige/70 hover:text-earthy"
          >
            <ShoppingBag className="w-4 h-4 text-olive" />
            Browse Shop
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 text-left cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F3D2E]/45"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[82vw] bg-warm-card h-full p-5 flex flex-col z-10 shadow-2xl border-r border-sand-border">
            <div className="flex items-center justify-between pb-4 border-b border-sand-border">
              <BrandLogo to="/" size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg text-muted hover:bg-beige/70"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="my-4">{renderNavLinks(() => setSidebarOpen(false))}</div>
            <div className="mt-auto pt-4 border-t border-sand-border space-y-1.5">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-muted hover:bg-beige/70"
              >
                <Home className="w-4 h-4 text-olive" />
                Back to Home
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 text-left"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Full-width Main Dashboard Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-warm-card/95 backdrop-blur-md border-b border-sand-border px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open Navigation"
              className="lg:hidden p-2 rounded-xl border border-sand-border text-earthy hover:bg-beige/70"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading text-lg sm:text-xl font-bold text-earthy truncate leading-tight">
                {title}
              </h1>
              <p className="text-[11px] text-muted hidden sm:block leading-none mt-0.5">
                {new Date().toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            {user?.role === 'customer' && (
              <button
                type="button"
                onClick={openDrawer}
                className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-sand-border bg-cream text-xs font-semibold text-earthy hover:bg-beige/70 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="hidden sm:inline">Cart</span>
                <span className="px-1.5 py-0.5 rounded-full bg-burnt text-white text-[10px]">
                  {cartCount}
                </span>
              </button>
            )}
            <div className="hidden sm:flex items-center gap-2.5">
              <UserAvatar
                src={user?.photoURL}
                name={user?.name || 'Member'}
                className="w-8 h-8 rounded-lg"
              />
              <span className="text-sm font-semibold text-ink max-w-32 truncate">
                {user?.name}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Suspense fallback={<DashboardSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <GroceryAssistant />
    </div>
  );
}
