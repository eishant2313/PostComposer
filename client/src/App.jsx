import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';
import { useAuthInit } from './hooks/useAuthInit';

/**
 * Root application component.
 * <Provider> (Redux) and <BrowserRouter> now live in main.jsx so this
 * component can focus purely on app-level concerns: bootstrapping the
 * auth session and rendering the router + global toast host.
 */
function App() {
  useAuthInit();

  return (
    <>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: { fontSize: '0.875rem' },
        }}
      />
    </>
  );
}

export default App;
