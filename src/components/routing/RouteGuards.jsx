import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingScreen } from '../common/LoadingScreen';

export function PrivateRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <LoadingScreen message="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export function RoleRoute({ allowedRoles = [], children }) {
  const { user, isAuthenticated, authLoading, getDashboardPath } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <LoadingScreen message="Loading your dashboard..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const normalizedRole = user?.role === 'store_manager' ? 'manager' : user?.role;
  if (allowedRoles.length > 0 && !allowedRoles.includes(normalizedRole)) {
    return <Navigate to={getDashboardPath(normalizedRole)} replace />;
  }

  return children;
}
