import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import {
  LayoutDashboard,
  Users,
  Receipt,
  Ticket,
  User,
  Package,
  PlusCircle,
  ClipboardList,
  ShoppingCart,
  CreditCard,
  Heart,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import MainLayout from './components/layout/MainLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import { PrivateRoute, RoleRoute } from './components/routing/RouteGuards';
import { LoadingScreen } from './components/common/LoadingScreen';
import ScrollToTop from './components/common/ScrollToTop';
import CartDrawer from './components/cart/CartDrawer';
import { ErrorBoundary } from './pages/error/ErrorFallbackPage';

const HomePage = lazy(() => import('./pages/public/HomePage'));
const ShopPage = lazy(() => import('./pages/public/ShopPage'));
const ProductDetailsPage = lazy(() => import('./pages/public/ProductDetailsPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const PaymentResultPage = lazy(() => import('./pages/payment/PaymentResultPage'));
const NotFoundPage = lazy(() => import('./pages/error/NotFoundPage'));

const AdminOverview = lazy(() => import('./pages/dashboard/admin/AdminOverview'));
const ManageManagers = lazy(() => import('./pages/dashboard/admin/ManageManagers'));
const ManageTransactions = lazy(() => import('./pages/dashboard/admin/ManageTransactions'));
const ManageCoupons = lazy(() => import('./pages/dashboard/admin/ManageCoupons'));

const ManagerOverview = lazy(() => import('./pages/dashboard/manager/ManagerOverview'));
const MyStoreProducts = lazy(() => import('./pages/dashboard/manager/MyStoreProducts'));
const AddProduct = lazy(() => import('./pages/dashboard/manager/AddProduct'));
const ManageOrders = lazy(() => import('./pages/dashboard/manager/ManageOrders'));

const CustomerOverview = lazy(() => import('./pages/dashboard/customer/CustomerOverview'));
const MyCartPage = lazy(() => import('./pages/dashboard/customer/MyCartPage'));
const CheckoutPage = lazy(() => import('./pages/dashboard/customer/CheckoutPage'));
const MyOrdersPage = lazy(() => import('./pages/dashboard/customer/MyOrdersPage'));
const WishlistPage = lazy(() => import('./pages/dashboard/customer/WishlistPage'));
const ProfileSettings = lazy(() => import('./components/dashboard/ProfileSettings'));

const ADMIN_NAV = [
  { to: '/dashboard/admin', label: 'Admin Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/admin/managers', label: 'Manage Store Managers', icon: Users },
  { to: '/dashboard/admin/transactions', label: 'Manage Transactions', icon: Receipt },
  { to: '/dashboard/admin/coupons', label: 'Manage Coupons', icon: Ticket },
  { to: '/dashboard/admin/profile', label: 'Admin Profile', icon: User },
];

const MANAGER_NAV = [
  { to: '/dashboard/manager', label: 'Store Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/manager/store', label: 'My Store', icon: Package },
  { to: '/dashboard/manager/add-product', label: 'Add Products', icon: PlusCircle },
  { to: '/dashboard/manager/orders', label: 'Manage Orders', icon: ClipboardList },
  { to: '/dashboard/manager/profile', label: 'Manager Profile', icon: User },
];

const CUSTOMER_NAV = [
  { to: '/dashboard/customer', label: 'Customer Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/customer/wishlist', label: 'My Wishlist', icon: Heart },
  { to: '/dashboard/customer/cart', label: 'My Cart', icon: ShoppingCart },
  { to: '/dashboard/customer/checkout', label: 'Checkout', icon: CreditCard },
  { to: '/dashboard/customer/orders', label: 'My Orders', icon: ClipboardList },
  { to: '/dashboard/customer/profile', label: 'Profile Management', icon: User },
];

function AppRoutes() {
  const { authLoading } = useAuth();

  if (authLoading) {
    return <LoadingScreen message="Loading GreenBasket..." />;
  }

  return (
    <Suspense fallback={<LoadingScreen message="Loading page..." />}>
      <Routes>
      {/* Public Website Layout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route
          path="/products/:id"
          element={
            <PrivateRoute>
              <ProductDetailsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <div className="gb-container py-10">
              <MyCartPage />
            </div>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Payment Callback Routes */}
        <Route path="/success" element={<PaymentResultPage outcome="success" />} />
        <Route path="/payment/success" element={<PaymentResultPage outcome="success" />} />
        <Route path="/fail" element={<PaymentResultPage outcome="fail" />} />
        <Route path="/payment/fail" element={<PaymentResultPage outcome="fail" />} />
        <Route path="/cancel" element={<PaymentResultPage outcome="cancel" />} />
        <Route path="/payment/cancel" element={<PaymentResultPage outcome="cancel" />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin Dashboard */}
      <Route
        path="/dashboard/admin"
        element={
          <RoleRoute allowedRoles={['admin']}>
            <DashboardLayout title="Admin Control Center" navItems={ADMIN_NAV} />
          </RoleRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="managers" element={<ManageManagers />} />
        <Route path="transactions" element={<ManageTransactions />} />
        <Route path="coupons" element={<ManageCoupons />} />
        <Route path="profile" element={<ProfileSettings />} />
      </Route>

      {/* Store Manager Dashboard */}
      <Route
        path="/dashboard/manager"
        element={
          <RoleRoute allowedRoles={['manager']}>
            <DashboardLayout title="Store Manager Workspace" navItems={MANAGER_NAV} />
          </RoleRoute>
        }
      >
        <Route index element={<ManagerOverview />} />
        <Route path="store" element={<MyStoreProducts />} />
        <Route path="add-product" element={<AddProduct />} />
        <Route path="orders" element={<ManageOrders />} />
        <Route path="profile" element={<ProfileSettings showStoreField />} />
      </Route>

      {/* Customer Dashboard */}
      <Route
        path="/dashboard/customer"
        element={
          <RoleRoute allowedRoles={['customer']}>
            <DashboardLayout title="Customer Dashboard" navItems={CUSTOMER_NAV} />
          </RoleRoute>
        }
      >
        <Route index element={<CustomerOverview />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route path="cart" element={<MyCartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<MyOrdersPage />} />
        <Route path="profile" element={<ProfileSettings />} />
      </Route>
    </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollToTop />
          <AuthProvider>
            <WishlistProvider>
              <CartProvider>
                <AppRoutes />
                <CartDrawer />
                <Toaster
                  position="top-right"
                  containerStyle={{ top: 82, right: 20 }}
                  toastOptions={{
                    duration: 3500,
                    style: {
                      borderRadius: '14px',
                      background: '#70421F',
                      color: '#FFF7E8',
                      border: '1px solid #E5D7C3',
                      fontSize: '13px',
                      fontWeight: '500',
                    },
                  }}
                />
              </CartProvider>
            </WishlistProvider>
          </AuthProvider>
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
