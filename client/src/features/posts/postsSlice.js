import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import api from '../../utils/api';
import { validatePostForPlatforms, POST_STATUSES } from '../../utils/platformRules';

/**
 * `composer` holds the form the user is actively editing. Draft *listing*
 * (search, browse many, duplicate, delete) lives in
 * features/drafts/draftsSlice.js — this slice is about the one post
 * currently being written.
 */
const initialComposerState = {
  id: null, // set once the post has been saved at least once
  title: '',
  content: '',
  platforms: [],
  mediaUrls: [],
  status: POST_STATUSES.DRAFT,
  scheduledAt: null,
};

const initialState = {
  composer: initialComposerState,
  saveStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  loadStatus: 'idle',
  error: null,
};

/** POST /posts or PUT /posts/:id depending on whether composer.id is set. */
export const savePost = createAsyncThunk(
  'posts/save',
  async (overrides, { getState, rejectWithValue }) => {
    const { composer } = getState().posts;
    const payload = { ...composer, ...overrides };

    const { valid, errors } = validatePostForPlatforms(payload);
    if (!valid) {
      return rejectWithValue(Object.values(errors)[0]);
    }

    try {
      const { data } = payload.id
        ? await api.put(`/posts/${payload.id}`, payload)
        : await api.post('/posts', payload);
      return data.data.post;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

/** GET /posts/:id — used to load an existing post into the composer for editing. */
export const fetchPostById = createAsyncThunk(
  'posts/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/posts/${id}`);
      return data.data.post;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setTitle(state, action) {
      state.composer.title = action.payload;
    },
    setContent(state, action) {
      state.composer.content = action.payload;
    },
    togglePlatform(state, action) {
      const key = action.payload;
      const idx = state.composer.platforms.indexOf(key);
      if (idx === -1) state.composer.platforms.push(key);
      else state.composer.platforms.splice(idx, 1);
    },
    addMediaUrl(state, action) {
      if (action.payload && !state.composer.mediaUrls.includes(action.payload)) {
        state.composer.mediaUrls.push(action.payload);
      }
    },
    removeMediaUrl(state, action) {
      state.composer.mediaUrls = state.composer.mediaUrls.filter((u) => u !== action.payload);
    },
    setScheduledAt(state, action) {
      state.composer.scheduledAt = action.payload;
    },
    resetComposer(state) {
      state.composer = initialComposerState;
      state.saveStatus = 'idle';
      state.error = null;
    },
    loadPostIntoComposer(state, action) {
      const post = action.payload;
      state.composer = {
        id: post._id || post.id,
        title: post.title || '',
        content: post.content || '',
        platforms: post.platforms || [],
        mediaUrls: post.mediaUrls || [],
        status: post.status,
        scheduledAt: post.scheduledAt,
      };
    },
    clearPostsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(savePost.pending, (state) => {
        state.saveStatus = 'loading';
        state.error = null;
      })
      .addCase(savePost.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        state.composer.id = action.payload._id;
        state.composer.status = action.payload.status;
      })
      .addCase(savePost.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.error = action.payload || 'Failed to save post';
      })
      .addCase(fetchPostById.pending, (state) => {
        state.loadStatus = 'loading';
      })
      .addCase(fetchPostById.fulfilled, (state, action) => {
        state.loadStatus = 'succeeded';
        postsSlice.caseReducers.loadPostIntoComposer(state, action);
      })
      .addCase(fetchPostById.rejected, (state, action) => {
        state.loadStatus = 'failed';
        state.error = action.payload || 'Failed to load post';
      });
  },
});

export const {
  setTitle,
  setContent,
  togglePlatform,
  addMediaUrl,
  removeMediaUrl,
  setScheduledAt,
  resetComposer,
  loadPostIntoComposer,
  clearPostsError,
} = postsSlice.actions;

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------
const selectPostsState = (state) => state.posts;

export const selectComposer = createSelector(selectPostsState, (posts) => posts.composer);
export const selectSaveStatus = createSelector(selectPostsState, (posts) => posts.saveStatus);
export const selectPostsError = createSelector(selectPostsState, (posts) => posts.error);

/**
 * Memoized validation result for the current composer content. Only
 * recomputes when content or the selected platforms actually change —
 * not on every keystroke touching, say, the title field.
 */
export const selectComposerValidation = createSelector(selectComposer, (composer) =>
  validatePostForPlatforms(composer)
);

export default postsSlice.reducer;
