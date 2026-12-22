import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Search,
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
  const [navSearch, setNavSearch] = useState('');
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

  const handleNavSearch = (e) => {
    e.preventDefault();
    const q = navSearch.trim();
    setMobileOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#22C55E] text-[#0F3D2E] shadow-xs'
        : 'text-white/90 hover:bg-white/12 hover:text-white'
    }`;

  return (
    <header className="print:hidden sticky top-0 z-40 bg-[#0F3D2E] text-white border-b border-[#14532D] shadow-sm">
      <div className="gb-container h-18 flex items-center justify-between gap-4">
        <BrandLogo to="/" inverted />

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

        <form
          onSubmit={handleNavSearch}
          className="hidden xl:flex items-center gap-2 bg-[#FAFAF4] border border-[#DCE8D9] rounded-xl px-3 py-1.5 w-60 focus-within:ring-2 focus-within:ring-[#22C55E]"
        >
          <Search className="w-4 h-4 text-[#64776A] shrink-0" />
          <input
            type="text"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Search fresh groceries..."
            aria-label="Search groceries"
            className="w-full bg-transparent text-xs text-[#19372B] placeholder:text-[#64776A] focus:outline-none"
          />
        </form>

        <div className="flex items-center gap-2.5">
          <NotificationBell darkSurface />
          {(!isAuthenticated || user?.role === 'customer') && (
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open Shopping Cart"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#F97316] text-white text-[11px] font-bold flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {!isAuthenticated ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white hover:bg-white/12 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-bold bg-[#22C55E] hover:bg-[#A3E635] text-[#0F3D2E] transition-colors shadow-xs"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative hidden md:block" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/18 text-white transition-colors cursor-pointer"
              >
                <UserAvatar
                  src={user?.photoURL}
                  name={user?.name || 'Member'}
                  className="w-7 h-7 rounded-lg"
                />
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-bold text-white leading-none max-w-28 truncate">
                    {user?.name || 'Member'}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A3E635] mt-0.5">
                    {user?.role === 'store_manager' ? 'Store Manager' : user?.role}
                  </p>
                </div>
                <ChevronDown className="w-4 h-4 text-white/80" />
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
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-white/20 bg-white/10 text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface text-ink px-4 py-4 space-y-2.5">
          <form
            onSubmit={handleNavSearch}
            className="flex items-center gap-2 bg-[#FAFAF4] border border-[#DCE8D9] rounded-xl px-3 py-2"
          >
            <Search className="w-4 h-4 text-[#64776A] shrink-0" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Search fresh groceries..."
              className="w-full bg-transparent text-sm text-[#19372B] placeholder:text-[#64776A] focus:outline-none"
            />
          </form>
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
