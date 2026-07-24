import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import api, { TOKEN_STORAGE_KEY } from '../../utils/api';

const initialState = {
  user: null, // { id, name, email, role, avatarUrl, isActive, createdAt }
  token: localStorage.getItem(TOKEN_STORAGE_KEY) || null,
  // 'idle' | 'loading' | 'succeeded' | 'failed' — drives loading UI/spinners
  status: 'idle',
  // Separate flag for the initial "am I already logged in?" bootstrap check,
  // so a stale login form doesn't flash before we've verified the token.
  isInitializing: true,
  error: null,
};

/** POST /auth/register — self-registration always lands as "editor". */
export const registerUser = createAsyncThunk(
  'auth/register',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      return data.data; // { user, token }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/** POST /auth/login */
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      return data.data; // { user, token }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/** GET /auth/me — used on app load to restore a session from a stored token. */
export const loadCurrentUser = createAsyncThunk(
  'auth/loadCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/auth/me');
      return data.data.user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/** PUT /auth/me — update name / avatar. */
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/auth/me', payload);
      return data.data.user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/** POST /auth/logout — best-effort server call; local state is always cleared. */
export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await api.post('/auth/logout');
  } catch {
    // Ignore network/server errors — logging out client-side must still succeed.
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Synchronous escape hatch used by the global 401 handler (see App.jsx)
    // to force-clear a session when the token expires mid-session.
    sessionExpired(state) {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    },
    clearAuthError(state) {
      state.error = null;
    },
    // Called on app boot when there's no stored token at all, so we skip
    // the /auth/me round trip and immediately stop showing the bootstrap
    // spinner (see hooks/useAuthInit.js).
    noStoredSession(state) {
      state.isInitializing = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- register ----
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem(TOKEN_STORAGE_KEY, action.payload.token);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Registration failed';
      })
      // ---- login ----
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem(TOKEN_STORAGE_KEY, action.payload.token);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Login failed';
      })
      // ---- loadCurrentUser (session bootstrap) ----
      .addCase(loadCurrentUser.pending, (state) => {
        state.isInitializing = true;
      })
      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isInitializing = false;
      })
      .addCase(loadCurrentUser.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.isInitializing = false;
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      })
      // ---- updateProfile ----
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      // ---- logout ----
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.status = 'idle';
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      });
  },
});

export const { sessionExpired, clearAuthError, noStoredSession } = authSlice.actions;

// ---------------------------------------------------------------------------
// Selectors (memoized with createSelector where they derive/compute values)
// ---------------------------------------------------------------------------
const selectAuthState = (state) => state.auth;

export const selectCurrentUser = createSelector(selectAuthState, (auth) => auth.user);
export const selectIsAuthenticated = createSelector(
  selectAuthState,
  (auth) => Boolean(auth.token) && Boolean(auth.user)
);
export const selectAuthStatus = createSelector(selectAuthState, (auth) => auth.status);
export const selectAuthError = createSelector(selectAuthState, (auth) => auth.error);
export const selectIsInitializing = createSelector(
  selectAuthState,
  (auth) => auth.isInitializing
);
export const selectUserRole = createSelector(
  selectAuthState,
  (auth) => auth.user?.role || null
);

export default authSlice.reducer;
