import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import api from '../../utils/api';

const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  searchTerm: '',
  page: 1,
  limit: 20,
  total: 0,
  pages: 1,
  actioningIds: [], // ids currently mid role-change/status-toggle/delete
  inviteStatus: 'idle',
};

/** GET /users?search=...&page=... */
export const fetchUsers = createAsyncThunk(
  'users/fetch',
  async (_, { getState, rejectWithValue }) => {
    const { searchTerm, page, limit } = getState().users;
    try {
      const { data } = await api.get('/users', {
        params: { search: searchTerm || undefined, page, limit },
      });
      return data.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/** POST /users — admin creates an account directly (no email invite service in this build). */
export const inviteUser = createAsyncThunk(
  'users/invite',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/users', payload);
      return data.data.user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/** PUT /users/:id/role */
export const updateUserRole = createAsyncThunk(
  'users/updateRole',
  async ({ id, role }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/users/${id}/role`, { role });
      return data.data.user;
    } catch (err) {
      return rejectWithValue({ id, message: err.message });
    }
  }
);

/** PUT /users/:id/status */
export const updateUserStatus = createAsyncThunk(
  'users/updateStatus',
  async ({ id, isActive }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/users/${id}/status`, { isActive });
      return data.data.user;
    } catch (err) {
      return rejectWithValue({ id, message: err.message });
    }
  }
);

/** DELETE /users/:id */
export const deleteUser = createAsyncThunk(
  'users/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/users/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue({ id, message: err.message });
    }
  }
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setUserSearchTerm(state, action) {
      state.searchTerm = action.payload;
      state.page = 1;
    },
    setUserPage(state, action) {
      state.page = action.payload;
    },
    clearUsersError(state) {
      state.error = null;
    },
    resetInviteStatus(state) {
      state.inviteStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- fetch ----
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.users;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to load users';
      })
      // ---- invite ----
      .addCase(inviteUser.pending, (state) => {
        state.inviteStatus = 'loading';
      })
      .addCase(inviteUser.fulfilled, (state, action) => {
        state.inviteStatus = 'succeeded';
        state.items = [action.payload, ...state.items];
        state.total += 1;
      })
      .addCase(inviteUser.rejected, (state, action) => {
        state.inviteStatus = 'failed';
        state.error = action.payload || 'Failed to create user';
      })
      // ---- role change ----
      .addCase(updateUserRole.pending, (state, action) => {
        state.actioningIds.push(action.meta.arg.id);
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const idx = state.items.findIndex((u) => u.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload.id);
      })
      .addCase(updateUserRole.rejected, (state, action) => {
        state.error = action.payload?.message || 'Failed to update role';
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload?.id);
      })
      // ---- status toggle ----
      .addCase(updateUserStatus.pending, (state, action) => {
        state.actioningIds.push(action.meta.arg.id);
      })
      .addCase(updateUserStatus.fulfilled, (state, action) => {
        const idx = state.items.findIndex((u) => u.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload.id);
      })
      .addCase(updateUserStatus.rejected, (state, action) => {
        state.error = action.payload?.message || 'Failed to update status';
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload?.id);
      })
      // ---- delete ----
      .addCase(deleteUser.pending, (state, action) => {
        state.actioningIds.push(action.meta.arg);
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter((u) => u.id !== action.payload);
        state.total = Math.max(0, state.total - 1);
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.error = action.payload?.message || 'Failed to delete user';
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload?.id);
      });
  },
});

export const { setUserSearchTerm, setUserPage, clearUsersError, resetInviteStatus } =
  usersSlice.actions;

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------
const selectUsersState = (state) => state.users;

export const selectUserItems = createSelector(selectUsersState, (u) => u.items);
export const selectUsersStatus = createSelector(selectUsersState, (u) => u.status);
export const selectUsersError = createSelector(selectUsersState, (u) => u.error);
export const selectUserSearchTerm = createSelector(selectUsersState, (u) => u.searchTerm);
export const selectUsersPagination = createSelector(selectUsersState, (u) => ({
  page: u.page,
  pages: u.pages,
  total: u.total,
}));
export const selectUsersActioningIds = createSelector(selectUsersState, (u) => u.actioningIds);
export const selectInviteStatus = createSelector(selectUsersState, (u) => u.inviteStatus);

export default usersSlice.reducer;
