import { createListenerMiddleware } from '@reduxjs/toolkit';
import { logoutUser, sessionExpired } from '../features/auth/authSlice';
import { resetState } from './rootReducer';

/**
 * Cross-slice side-effect hub. Rather than every feature slice needing to
 * know about auth events, we listen centrally and dispatch a single
 * RESET_STATE action (see rootReducer.js). As more slices are added
 * (posts, drafts, scheduling, users) they get cleared for free — no
 * per-slice logout handling required.
 */
export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
  matcher: (action) =>
    action.type === logoutUser.fulfilled.type || action.type === sessionExpired.type,
  effect: async (_action, listenerApi) => {
    listenerApi.dispatch(resetState());
  },
});
