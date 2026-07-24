import { combineReducers } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import uiReducer from '../features/ui/uiSlice';
import postsReducer from '../features/posts/postsSlice';
import draftsReducer from '../features/drafts/draftsSlice';
import schedulingReducer from '../features/scheduling/schedulingSlice';
import analyticsReducer from '../features/analytics/analyticsSlice';
import usersReducer from '../features/users/usersSlice';

/**
 * NOTE: This is the reducer map as it stands after the User Management
 * stage — all planned feature slices are now registered here.
 */
const appReducer = combineReducers({
  auth: authReducer,
  ui: uiReducer,
  posts: postsReducer,
  drafts: draftsReducer,
  scheduling: schedulingReducer,
  analytics: analyticsReducer,
  users: usersReducer,
});

/** Dispatched by listenerMiddleware whenever the user logs out or a 401 expires their session. */
export const RESET_STATE = 'app/resetState';
export const resetState = () => ({ type: RESET_STATE });

/**
 * Wraps appReducer so that a RESET_STATE action clears every slice back to
 * its initial state — EXCEPT `ui`, since sidebar-collapsed/theme are device
 * preferences, not user data, and shouldn't reset just because someone logs
 * out (e.g. on a shared kiosk workflow where a new user logs in right after).
 *
 * This is the standard Redux pattern for "reset the whole store": pass a
 * partial state object into the combined reducer — any key you omit gets
 * reinitialized by that slice's own reducer(undefined, action).
 */
const rootReducer = (state, action) => {
  if (action.type === RESET_STATE) {
    state = { ui: state?.ui };
  }
  return appReducer(state, action);
};

export default rootReducer;
