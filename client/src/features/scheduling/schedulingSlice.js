import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import api from '../../utils/api';

/**
 * Owns everything the Calendar page needs: which posts are scheduled
 * within the currently-visible date range, and mutations that come from
 * interacting with the calendar itself (drag-to-reschedule, unschedule
 * back to draft, delete). Distinct from `draftsSlice` (list of drafts)
 * and `postsSlice` (the in-progress Composer form) even though all three
 * ultimately talk to the same /api/posts resource.
 */
const initialState = {
  events: [], // raw posts with status 'scheduled' for the visible range
  range: { from: null, to: null },
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  actioningIds: [],
};

/** GET /posts?status=scheduled&from=...&to=... */
export const fetchScheduledPosts = createAsyncThunk(
  'scheduling/fetch',
  async ({ from, to }, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/posts', {
        params: { status: 'scheduled', from, to, limit: 100 },
      });
      return { posts: data.data.posts, from, to };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/** PUT /posts/:id — used when a post is dragged to a new day/time on the calendar. */
export const reschedulePost = createAsyncThunk(
  'scheduling/reschedule',
  async ({ id, scheduledAt }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/posts/${id}`, {
        status: 'scheduled',
        scheduledAt,
      });
      return data.data.post;
    } catch (err) {
      return rejectWithValue({ id, message: err.message });
    }
  }
);

/** PUT /posts/:id — pulls a scheduled post back to draft (removes it from the calendar). */
export const unschedulePost = createAsyncThunk(
  'scheduling/unschedule',
  async (id, { rejectWithValue }) => {
    try {
      await api.put(`/posts/${id}`, { status: 'draft' });
      return id;
    } catch (err) {
      return rejectWithValue({ id, message: err.message });
    }
  }
);

/** DELETE /posts/:id */
export const deleteScheduledPost = createAsyncThunk(
  'scheduling/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/posts/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue({ id, message: err.message });
    }
  }
);

const schedulingSlice = createSlice({
  name: 'scheduling',
  initialState,
  reducers: {
    clearSchedulingError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- fetch ----
      .addCase(fetchScheduledPosts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchScheduledPosts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.events = action.payload.posts;
        state.range = { from: action.payload.from, to: action.payload.to };
      })
      .addCase(fetchScheduledPosts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to load the calendar';
      })
      // ---- reschedule ----
      .addCase(reschedulePost.pending, (state, action) => {
        state.actioningIds.push(action.meta.arg.id);
      })
      .addCase(reschedulePost.fulfilled, (state, action) => {
        const idx = state.events.findIndex((p) => p._id === action.payload._id);
        if (idx !== -1) state.events[idx] = action.payload;
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload._id);
      })
      .addCase(reschedulePost.rejected, (state, action) => {
        state.error = action.payload?.message || 'Failed to reschedule post';
        state.actioningIds = state.actioningIds.filter((id) => id !== action.payload?.id);
      })
      // ---- unschedule ----
      .addCase(unschedulePost.fulfilled, (state, action) => {
        state.events = state.events.filter((p) => p._id !== action.payload);
      })
      .addCase(unschedulePost.rejected, (state, action) => {
        state.error = action.payload?.message || 'Failed to move post back to draft';
      })
      // ---- delete ----
      .addCase(deleteScheduledPost.fulfilled, (state, action) => {
        state.events = state.events.filter((p) => p._id !== action.payload);
      })
      .addCase(deleteScheduledPost.rejected, (state, action) => {
        state.error = action.payload?.message || 'Failed to delete post';
      });
  },
});

export const { clearSchedulingError } = schedulingSlice.actions;

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------
const selectSchedulingState = (state) => state.scheduling;

export const selectScheduledPosts = createSelector(
  selectSchedulingState,
  (s) => s.events
);
export const selectSchedulingStatus = createSelector(selectSchedulingState, (s) => s.status);
export const selectSchedulingError = createSelector(selectSchedulingState, (s) => s.error);
export const selectSchedulingActioningIds = createSelector(
  selectSchedulingState,
  (s) => s.actioningIds
);

/**
 * Maps raw posts into the { title, start, end, resource } shape
 * react-big-calendar expects. Memoized so the Calendar's `events` prop
 * stays referentially stable across renders that don't actually change
 * the underlying post list (react-big-calendar re-derives layout on every
 * new events array).
 */
export const selectCalendarEvents = createSelector(selectScheduledPosts, (posts) =>
  posts
    .filter((p) => p.scheduledAt)
    .map((p) => {
      const start = new Date(p.scheduledAt);
      return {
        id: p._id,
        title: p.title || p.content?.slice(0, 40) || 'Untitled post',
        start,
        end: start,
        allDay: false,
        resource: p,
      };
    })
);

export default schedulingSlice.reducer;
