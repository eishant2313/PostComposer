import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import api from '../../utils/api';
import { PLATFORM_RULES } from '../../utils/platformRules';

const initialState = {
  summary: null, // { totalPosts, byStatus, byPlatform, postsOverTime, upcomingScheduledCount }
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

/** GET /analytics/summary */
export const fetchAnalyticsSummary = createAsyncThunk(
  'analytics/fetchSummary',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/analytics/summary');
      return data.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    clearAnalyticsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalyticsSummary.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAnalyticsSummary.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.summary = action.payload;
      })
      .addCase(fetchAnalyticsSummary.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to load analytics';
      });
  },
});

export const { clearAnalyticsError } = analyticsSlice.actions;

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------
const selectAnalyticsState = (state) => state.analytics;

export const selectAnalyticsSummary = createSelector(
  selectAnalyticsState,
  (a) => a.summary
);
export const selectAnalyticsStatus = createSelector(selectAnalyticsState, (a) => a.status);
export const selectAnalyticsError = createSelector(selectAnalyticsState, (a) => a.error);

/** Recharts-ready [{ name, value, color }] for the platform breakdown pie/bar chart. */
export const selectPlatformChartData = createSelector(selectAnalyticsSummary, (summary) => {
  if (!summary) return [];
  return Object.entries(summary.byPlatform).map(([key, value]) => ({
    name: PLATFORM_RULES[key]?.label || key,
    value,
    key,
  }));
});

/** Recharts-ready [{ date, count }] for the 30-day posts-created trend line. */
export const selectPostsOverTimeChartData = createSelector(
  selectAnalyticsSummary,
  (summary) => summary?.postsOverTime || []
);

/** Convenience flat object for the dashboard's stat cards. */
export const selectStatusCounts = createSelector(
  selectAnalyticsSummary,
  (summary) => summary?.byStatus || { draft: 0, scheduled: 0, published: 0 }
);

export default analyticsSlice.reducer;
