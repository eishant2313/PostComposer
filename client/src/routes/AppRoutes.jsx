import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import ComposerPage from '../pages/ComposerPage';
import DraftsPage from '../pages/DraftsPage';
import CalendarPage from '../pages/CalendarPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import UserManagementPage from '../pages/UserManagementPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import NotFoundPage from '../pages/NotFoundPage';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import DashboardLayout from '../components/layout/DashboardLayout';
import { ROLES } from '../utils/constants';

/**
 * Route tree:
 *   /login, /register, /unauthorized          — public
 *   /dashboard, /drafts, /calendar, /analytics — any authenticated role
 *   /composer, /composer/:id                   — admin/editor only (viewers are read-only)
 *   /users                                       — admin only
 *
 * All planned feature pages are now built — this is the final route tree.
 */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route element={<RoleRoute allowed={[ROLES.ADMIN, ROLES.EDITOR]} />}>
            <Route path="/composer" element={<ComposerPage />} />
            <Route path="/composer/:id" element={<ComposerPage />} />
          </Route>

          <Route path="/drafts" element={<DraftsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />

          <Route element={<RoleRoute allowed={[ROLES.ADMIN]} />}>
            <Route path="/users" element={<UserManagementPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
