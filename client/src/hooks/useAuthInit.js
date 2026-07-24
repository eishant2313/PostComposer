import { useEffect } from 'react';
import { useAppDispatch } from '../app/hooks';
import {
  loadCurrentUser,
  noStoredSession,
  sessionExpired,
} from '../features/auth/authSlice';
import { TOKEN_STORAGE_KEY } from '../utils/api';

/**
 * On mount:
 *  - If a JWT is already in localStorage, verify it via GET /auth/me so a
 *    page refresh doesn't log the user out.
 *  - Otherwise, immediately mark initialization as complete.
 *
 * Also subscribes to the global 'auth:unauthorized' event (dispatched by
 * the axios response interceptor on any 401) so an expired/invalid token
 * clears client state and bounces the user to /login.
 */
export function useAuthInit() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      dispatch(loadCurrentUser());
    } else {
      dispatch(noStoredSession());
    }

    const handleUnauthorized = () => dispatch(sessionExpired());
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [dispatch]);
}
