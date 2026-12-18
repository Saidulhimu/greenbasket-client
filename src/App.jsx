import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import {
  LayoutDashboard,
  Users,
  Receipt,
  User,
  Package,
  PlusCircle,
  ClipboardList,
  ShoppingCart,
  CreditCard,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import MainLayout from './components/layout/MainLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import { PrivateRoute, RoleRoute } from './components/routing/RouteGuards';
import { LoadingScreen } from './components/common/LoadingScreen';
import ScrollToTop from './components/common/ScrollToTop';
import { ErrorBoundary } from './pages/error/ErrorFallbackPage';

import HomePage from './pages/public/HomePage';
import ShopPage from './pages/public/ShopPage';
import ProductDetailsPage from './pages/public/ProductDetailsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import PaymentResultPage from './pages/payment/PaymentResultPage';
import NotFoundPage from './pages/error/NotFoundPage';

import AdminOverview from './pages/dashboard/admin/AdminOverview';
import ManageManagers from './pages/dashboard/admin/ManageManagers';
import ManageTransactions from './pages/dashboard/admin/ManageTransactions';

import ManagerOverview from './pages/dashboard/manager/ManagerOverview';
import MyStoreProducts from './pages/dashboard/manager/MyStoreProducts';
import AddProduct from './pages/dashboard/manager/AddProduct';
import ManageOrders from './pages/dashboard/manager/ManageOrders';

import CustomerOverview from './pages/dashboard/customer/CustomerOverview';
import MyCartPage from './pages/dashboard/customer/MyCartPage';
import CheckoutPage from './pages/dashboard/customer/CheckoutPage';
import MyOrdersPage from './pages/dashboard/customer/MyOrdersPage';
import ProfileSettings from './components/dashboard/ProfileSettings';

const ADMIN_NAV = [
  { to: '/dashboard/admin', label: 'Admin Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/admin/managers', label: 'Manage Store Managers', icon: Users },
  { to: '/dashboard/admin/transactions', label: 'Manage Transactions', icon: Receipt },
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
        <Route path="cart" element={<MyCartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<MyOrdersPage />} />
        <Route path="profile" element={<ProfileSettings />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          <CartProvider>
            <AppRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                style: {
                  borderRadius: '14px',
                  background: '#0F3D2E',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '500',
                },
              }}
            />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
