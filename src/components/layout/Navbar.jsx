import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import UserAvatar from '../common/UserAvatar';
import NotificationBell from '../dashboard/NotificationBell';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, logout, getDashboardPath } = useAuth();
  const { cartCount, openDrawer } = useCart();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const dashboardPath = getDashboardPath();
  const profilePath = `${dashboardPath}/profile`;

  const handleLogout = () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-earthy text-warm-card shadow-xs'
        : 'text-ink hover:bg-beige/75 hover:text-earthy'
    }`;

  return (
    <header className="print:hidden sticky top-0 z-40 bg-cream/92 backdrop-blur-md border-b border-sand-border">
      <div className="gb-container h-18 flex items-center justify-between gap-4">
        <BrandLogo to="/" />

        <nav className="hidden md:flex items-center gap-1.5" aria-label="Primary Navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>
          {isAuthenticated && (
            <NavLink to={dashboardPath} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          <NotificationBell />
          {(!isAuthenticated || user?.role === 'customer') && (
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open Shopping Cart"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl border border-sand-border bg-warm-card text-earthy hover:border-earthy hover:bg-beige/50 transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-burnt text-white text-[11px] font-bold flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {!isAuthenticated ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-earthy hover:bg-beige/70 transition-colors"
              >
                Login
              </Link>
              <Link to="/register" className="gb-btn-primary text-sm py-2 px-4">
                Register
              </Link>
            </div>
          ) : (
            <div className="relative hidden md:block" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-sand-border bg-warm-card hover:border-earthy transition-colors cursor-pointer"
              >
                <UserAvatar
                  src={user?.photoURL}
                  name={user?.name || 'Member'}
                  className="w-7 h-7 rounded-lg"
                />
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-bold text-ink leading-none max-w-28 truncate">
                    {user?.name || 'Member'}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-olive mt-0.5">
                    {user?.role === 'store_manager' ? 'Store Manager' : user?.role}
                  </p>
                </div>
                <ChevronDown className="w-4 h-4 text-muted" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-warm-card rounded-2xl border border-sand-border shadow-xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-sand-border/80">
                    <p className="text-sm font-bold text-ink truncate">{user?.name}</p>
                    <p className="text-xs text-muted truncate">{user?.email}</p>
                  </div>
                  <Link
                    to={dashboardPath}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink hover:bg-beige/60 hover:text-earthy"
                  >
                    <LayoutDashboard className="w-4 h-4 text-olive" />
                    Dashboard
                  </Link>
                  <Link
                    to={profilePath}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink hover:bg-beige/60 hover:text-earthy"
                  >
                    <UserIcon className="w-4 h-4 text-olive" />
                    My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-sand-border bg-warm-card text-earthy"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-sand-border bg-warm-card px-4 py-4 space-y-2">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold text-ink hover:bg-beige/70"
          >
            Home
          </NavLink>
          <NavLink
            to="/shop"
            onClick={() => setMobileOpen(false)}
            className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold text-ink hover:bg-beige/70"
          >
            Shop
          </NavLink>

          {!isAuthenticated ? (
            <div className="pt-2 grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="gb-btn-secondary text-sm py-2.5"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="gb-btn-primary text-sm py-2.5"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="pt-2 border-t border-sand-border space-y-1.5">
              <Link
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-earthy bg-beige/70"
              >
                <LayoutDashboard className="w-4 h-4 text-olive" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 text-left"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
