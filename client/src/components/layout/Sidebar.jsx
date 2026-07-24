import { memo, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { LuX } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectSidebarContext } from '../../app/selectors';
import { closeMobileSidebar } from '../../features/ui/uiSlice';
import NAV_ITEMS from './navConfig';

function SidebarContent({ collapsed, role, onNavigate }) {
  // Memoize the role-filtered nav list so it's only recomputed when the
  // role actually changes, not on every sidebar re-render.
  const visibleItems = useMemo(
    () => NAV_ITEMS.filter((item) => item.roles.includes(role)),
    [role]
  );

  return (
    <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
      {visibleItems.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors
             ${collapsed ? 'justify-center' : ''}
             ${
               isActive
                 ? 'bg-brand-50 text-brand-700'
                 : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
             }`
          }
          title={collapsed ? label : undefined}
        >
          <Icon className="shrink-0" size={18} />
          {!collapsed && <span className="truncate">{label}</span>}
        </NavLink>
      ))}
    </nav>
  );
}

function Sidebar() {
  const dispatch = useAppDispatch();
  const { role, isMobileOpen, isCollapsed } = useAppSelector(selectSidebarContext);

  const closeMobile = () => dispatch(closeMobileSidebar());

  return (
    <>
      {/* Desktop static sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col border-r border-gray-200 bg-white transition-all duration-200
          ${isCollapsed ? 'w-[72px]' : 'w-64'}`}
      >
        <div className="h-16 flex items-center px-4 border-b border-gray-200">
          <span className="text-lg font-bold text-brand-600">
            {isCollapsed ? 'PC' : 'PostComposer'}
          </span>
        </div>
        <SidebarContent collapsed={isCollapsed} role={role} onNavigate={() => {}} />
      </aside>

      {/* Mobile drawer + backdrop */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={closeMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[80vw] bg-white h-full flex flex-col shadow-xl animate-in slide-in-from-left">
            <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
              <span className="text-lg font-bold text-brand-600">PostComposer</span>
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close menu"
                className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100"
              >
                <LuX size={20} />
              </button>
            </div>
            <SidebarContent collapsed={false} role={role} onNavigate={closeMobile} />
          </aside>
        </div>
      )}
    </>
  );
}

export default memo(Sidebar);
