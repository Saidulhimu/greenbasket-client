import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Home, ShoppingBag, ShoppingCart } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import GroceryAssistant from '../assistant/GroceryAssistant';

export default function DashboardLayout({ title, navItems = [] }) {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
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
                  ? 'bg-[#0F3D2E] text-white shadow-sm'
                  : 'text-[#57534E] hover:bg-emerald-50 hover:text-[#0F3D2E]'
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
    <div className="min-h-screen w-full bg-[#FAF9F6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col bg-white border-r border-stone-200 p-5 sticky top-0 h-screen">
        <div className="pb-5 border-b border-stone-100">
          <BrandLogo to="/" />
        </div>

        <div className="my-5 px-3 py-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center gap-3">
          <img
            src={
              user?.photoURL ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user?.name || 'User'
              )}&background=0F3D2E&color=fff`
            }
            alt={user?.name}
            className="w-10 h-10 rounded-xl object-cover bg-stone-200 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#1C1917] truncate">{user?.name}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#16A34A]">
              {user?.role === 'store_manager' ? 'Store Manager' : user?.role}
            </p>
          </div>
        </div>

        {renderNavLinks()}

        <div className="pt-4 border-t border-stone-100 space-y-1.5">
          <Link
            to="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#57534E] hover:bg-stone-100"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            to="/shop"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#57534E] hover:bg-stone-100"
          >
            <ShoppingBag className="w-4 h-4" />
            Browse Shop
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 text-left cursor-pointer"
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
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[82vw] bg-white h-full p-5 flex flex-col z-10 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <BrandLogo to="/" size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg text-stone-600 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="my-4">{renderNavLinks(() => setSidebarOpen(false))}</div>
            <div className="mt-auto pt-4 border-t border-stone-100 space-y-1.5">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#57534E] hover:bg-stone-100"
              >
                <Home className="w-4 h-4" />
                Back to Home
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 text-left"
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
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open Navigation"
              className="lg:hidden p-2 rounded-xl border border-stone-200 text-[#0F3D2E] hover:bg-stone-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-heading text-lg sm:text-xl font-bold text-[#0F3D2E] truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={user?.role === 'customer' ? '/dashboard/customer/cart' : '/cart'}
              className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold text-[#0F3D2E] hover:bg-emerald-50"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#16A34A] text-white text-[10px]">
                {cartCount}
              </span>
            </Link>
            <div className="hidden sm:flex items-center gap-2.5">
              <img
                src={
                  user?.photoURL ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    user?.name || 'User'
                  )}&background=0F3D2E&color=fff`
                }
                alt={user?.name}
                className="w-8 h-8 rounded-lg object-cover bg-stone-200"
              />
              <span className="text-sm font-semibold text-[#1C1917] max-w-32 truncate">
                {user?.name}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <GroceryAssistant />
    </div>
  );
}
