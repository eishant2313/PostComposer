import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import api from '../../utils/api';

/**
 * This slice owns the *list* of drafts (search, browse, duplicate, delete).
 * The single post currently being written lives in features/posts/postsSlice.js.
 * Both operate on the same backend Post resource — they're separate Redux
 * slices because they represent different UI concerns (a list view vs. a
 * form), matching the spec's explicit "posts" and "drafts" slice split.
 */
const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  searchTerm: '',
  page: 1,
  limit: 12,
  total: 0,
  pages: 1,
  // Tracks in-flight delete/duplicate per-id so only that card's button spins.
  actioningIds: [],
};

/** GET /posts?status=draft&search=...&page=... */
export const fetchDrafts = createAsyncThunk(
  'drafts/fetch',
  async (_, { getState, rejectWithValue }) => {
    const { searchTerm, page, limit } = getState().drafts;
    try {
      const { data } = await api.get('/posts', {
        params: { status: 'draft', search: searchTerm || undefined, page, limit },
      });
      return data.data; // { posts, total, page, limit, pages }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/** DELETE /posts/:id */
export const deleteDraft = createAsyncThunk(
  'drafts/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/posts/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue({ id, message: err.message });
    }
  }
);

/** POST /posts/:id/duplicate */
export const duplicateDraft = createAsyncThunk(
  'drafts/duplicate',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/posts/${id}/duplicate`);
      return data.data.post;
    } catch (err) {
      return rejectWithValue({ id, message: err.message });
    }
  }
);

const draftsSlice = createSlice({
  name: 'drafts',
  initialState,
  reducers: {
    setSearchTerm(state, action) {
      state.searchTerm = action.payload;
      state.page = 1; // any new search restarts pagination
    },
    setPage(state, action) {
      state.page = action.payload;
    },
    clearDraftsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- fetch ----
      .addCase(fetchDrafts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDrafts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.posts;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
      })
      .addCase(fetchDrafts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to load drafts';
      })
      // ---- delete ----
      .addCase(deleteDraft.pending, (state, action) => {
        state.actioningIds.push(action.meta.arg);
      })
      .addCase(deleteDraft.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p._id !== action.payload);
        state.total = Math.max(0, state.total - 1);
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload);
      })
      .addCase(deleteDraft.rejected, (state, action) => {
        state.error = action.payload?.message || 'Failed to delete draft';
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload?.id);
      })
      // ---- duplicate ----
      .addCase(duplicateDraft.pending, (state, action) => {
        state.actioningIds.push(action.meta.arg);
      })
      .addCase(duplicateDraft.fulfilled, (state, action) => {
        state.items = [action.payload, ...state.items];
        state.total += 1;
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload._id);
      })
      .addCase(duplicateDraft.rejected, (state, action) => {
        state.error = action.payload?.message || 'Failed to duplicate draft';
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload?.id);
      });
  },
});

export const { setSearchTerm, setPage, clearDraftsError } = draftsSlice.actions;

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------
const selectDraftsState = (state) => state.drafts;

export const selectDraftItems = createSelector(selectDraftsState, (d) => d.items);
export const selectDraftsStatus = createSelector(selectDraftsState, (d) => d.status);
export const selectDraftsError = createSelector(selectDraftsState, (d) => d.error);
export const selectSearchTerm = createSelector(selectDraftsState, (d) => d.searchTerm);
export const selectDraftsPagination = createSelector(selectDraftsState, (d) => ({
  page: d.page,
  pages: d.pages,
  total: d.total,
}));
export const selectActioningIds = createSelector(selectDraftsState, (d) => d.actioningIds);

export default draftsSlice.reducer;
