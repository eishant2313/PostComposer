import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { selectIsAuthenticated, selectIsInitializing } from '../features/auth/authSlice';
import Spinner from '../components/ui/Spinner';

/**
 * Wraps a set of nested routes and requires authentication to render them.
 * While the initial "is there a valid session?" check is in flight, we show
 * a spinner rather than redirecting — otherwise a logged-in user refreshing
 * the page would flash through /login before their token is verified.
 */
function ProtectedRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isInitializing = useAppSelector(selectIsInitializing);
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center text-brand-600">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
