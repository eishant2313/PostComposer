import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import { useAppDispatch } from '../../app/hooks';
import { closeMobileSidebar } from '../../features/ui/uiSlice';

/**
 * Top-level authenticated shell: fixed sidebar (desktop) / drawer (mobile)
 * on the left, sticky navbar + routed content + footer on the right.
 * Rendered once around every protected route via <Route element={<DashboardLayout/>}>.
 */
function DashboardLayout() {
  const dispatch = useAppDispatch();
  const location = useLocation();

  // Close the mobile drawer automatically whenever the route changes.
  useEffect(() => {
    dispatch(closeMobileSidebar());
  }, [location.pathname, dispatch]);

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 overflow-y-auto px-4 lg:px-6 py-6">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default DashboardLayout;
