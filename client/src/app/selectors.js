import { createSelector } from '@reduxjs/toolkit';
import { selectUserRole } from '../features/auth/authSlice';
import { selectIsMobileSidebarOpen, selectIsSidebarCollapsed } from '../features/ui/uiSlice';

/**
 * Example of composing selectors across slice boundaries. `createSelector`
 * memoizes on its input selectors' outputs, so `Sidebar` only re-renders
 * when role, mobile-open, or collapsed actually change — not on unrelated
 * auth/ui state churn (e.g. a profile update touching `auth.user.name`
 * won't recompute this).
 *
 * More cross-slice selectors (e.g. "posts due today" combining `posts` +
 * `scheduling`) are added here as those slices land in later stages.
 */
export const selectSidebarContext = createSelector(
  [selectUserRole, selectIsMobileSidebarOpen, selectIsSidebarCollapsed],
  (role, isMobileOpen, isCollapsed) => ({ role, isMobileOpen, isCollapsed })
);
