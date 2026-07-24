import reducer, {
  loginUser,
  registerUser,
  logoutUser,
  sessionExpired,
  noStoredSession,
  selectIsAuthenticated,
  selectCurrentUser,
  selectUserRole,
} from './authSlice';
import { TOKEN_STORAGE_KEY } from '../../utils/api';

const sampleUser = {
  id: 'u1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  role: 'editor',
};

beforeEach(() => {
  localStorage.clear();
});

describe('authSlice reducer', () => {
  it('returns the initial state', () => {
    const state = reducer(undefined, { type: '@@INIT' });
    expect(state.user).toBeNull();
    expect(state.status).toBe('idle');
    expect(state.isInitializing).toBe(true);
  });

  it('loginUser.fulfilled stores the user, token, and persists the token to localStorage', () => {
    const state = reducer(undefined, {
      type: loginUser.fulfilled.type,
      payload: { user: sampleUser, token: 'jwt-123' },
    });

    expect(state.user).toEqual(sampleUser);
    expect(state.token).toBe('jwt-123');
    expect(state.status).toBe('succeeded');
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-123');
  });

  it('loginUser.rejected stores the error and does not touch localStorage', () => {
    const state = reducer(undefined, {
      type: loginUser.rejected.type,
      payload: 'Invalid email or password',
    });

    expect(state.status).toBe('failed');
    expect(state.error).toBe('Invalid email or password');
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('registerUser.fulfilled behaves the same as login (stores user/token)', () => {
    const state = reducer(undefined, {
      type: registerUser.fulfilled.type,
      payload: { user: sampleUser, token: 'jwt-456' },
    });
    expect(state.user).toEqual(sampleUser);
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-456');
  });

  it('logoutUser.fulfilled clears user/token and removes the stored token', () => {
    const loggedIn = reducer(undefined, {
      type: loginUser.fulfilled.type,
      payload: { user: sampleUser, token: 'jwt-123' },
    });

    const loggedOut = reducer(loggedIn, { type: logoutUser.fulfilled.type });

    expect(loggedOut.user).toBeNull();
    expect(loggedOut.token).toBeNull();
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('sessionExpired clears the session (used when a 401 fires mid-session)', () => {
    const loggedIn = reducer(undefined, {
      type: loginUser.fulfilled.type,
      payload: { user: sampleUser, token: 'jwt-123' },
    });

    const state = reducer(loggedIn, sessionExpired());

    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('noStoredSession flips isInitializing off without touching user/token', () => {
    const initial = reducer(undefined, { type: '@@INIT' });
    const state = reducer(initial, noStoredSession());
    expect(state.isInitializing).toBe(false);
    expect(state.user).toBeNull();
  });
});

describe('authSlice selectors', () => {
  const buildRootState = (authState) => ({ auth: authState });

  it('selectIsAuthenticated is true only when both token and user are present', () => {
    const both = reducer(undefined, {
      type: loginUser.fulfilled.type,
      payload: { user: sampleUser, token: 'jwt-123' },
    });
    expect(selectIsAuthenticated(buildRootState(both))).toBe(true);

    const noUser = { ...both, user: null };
    expect(selectIsAuthenticated(buildRootState(noUser))).toBe(false);

    const noToken = { ...both, token: null };
    expect(selectIsAuthenticated(buildRootState(noToken))).toBe(false);
  });

  it('selectCurrentUser and selectUserRole read from the user object', () => {
    const state = reducer(undefined, {
      type: loginUser.fulfilled.type,
      payload: { user: sampleUser, token: 'jwt-123' },
    });
    const root = buildRootState(state);
    expect(selectCurrentUser(root)).toEqual(sampleUser);
    expect(selectUserRole(root)).toBe('editor');
  });

  it('selectUserRole is null when logged out', () => {
    const initial = reducer(undefined, { type: '@@INIT' });
    expect(selectUserRole(buildRootState(initial))).toBeNull();
  });
});
