import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { selectUserRole } from '../features/auth/authSlice';

/**
 * Nested inside <ProtectedRoute>, this further restricts a route subtree
 * to specific roles. Users who are authenticated but lack the required
 * role are redirected to /unauthorized rather than /login.
 *
 * Usage:
 *   <Route element={<RoleRoute allowed={['admin']} />}>
 *     <Route path="/users" element={<UserManagementPage />} />
 *   </Route>
 */
function RoleRoute({ allowed = [] }) {
  const role = useAppSelector(selectUserRole);

  if (!allowed.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}

export default RoleRoute;
