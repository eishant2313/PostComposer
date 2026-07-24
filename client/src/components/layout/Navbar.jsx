import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LuMenu, LuPanelLeftClose, LuPanelLeft, LuChevronDown, LuLogOut } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logoutUser, selectCurrentUser } from '../../features/auth/authSlice';
import {
  toggleMobileSidebar,
  toggleSidebarCollapsed,
  selectIsSidebarCollapsed,
} from '../../features/ui/uiSlice';
import { ROLE_LABELS } from '../../utils/constants';
import NAV_ITEMS from './navConfig';

/** Derives a human-friendly page title from the current path. */
function usePageTitle() {
  const { pathname } = useLocation();
  return useMemo(() => {
    const match = NAV_ITEMS.find((item) => pathname.startsWith(item.path));
    return match?.label || 'PostComposer';
  }, [pathname]);
}

function UserMenu() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = useMemo(
    () =>
      (user?.name || '?')
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase(),
    [user?.name]
  );

  const handleLogout = useCallback(async () => {
    setIsOpen(false);
    await dispatch(logoutUser());
    toast.success('Logged out');
  }, [dispatch]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-gray-100 transition-colors"
      >
        <span className="h-8 w-8 rounded-full bg-brand-600 text-white text-xs font-semibold flex items-center justify-center">
          {initials}
        </span>
        <span className="hidden sm:block text-sm font-medium text-gray-700">
          {user?.name}
        </span>
        <LuChevronDown size={16} className="text-gray-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-lg border border-gray-200 bg-white shadow-lg py-1 z-50">
          <div className="px-3 py-2 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-brand-50 text-brand-700">
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <LuLogOut size={16} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

function Navbar() {
  const dispatch = useAppDispatch();
  const title = usePageTitle();
  const isCollapsed = useAppSelector(selectIsSidebarCollapsed);
  const CollapseIcon = isCollapsed ? LuPanelLeft : LuPanelLeftClose;

  return (
    <header className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleMobileSidebar())}
          aria-label="Open menu"
          className="lg:hidden p-2 -ml-2 rounded-md text-gray-600 hover:bg-gray-100"
        >
          <LuMenu size={20} />
        </button>
        <button
          type="button"
          onClick={() => dispatch(toggleSidebarCollapsed())}
          aria-label="Toggle sidebar"
          className="hidden lg:flex p-2 -ml-2 rounded-md text-gray-600 hover:bg-gray-100"
        >
          <CollapseIcon size={18} />
        </button>
        <h1 className="text-base font-semibold text-gray-900">{title}</h1>
      </div>

      <UserMenu />
    </header>
  );
}

export default memo(Navbar);
