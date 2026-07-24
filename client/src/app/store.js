import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './rootReducer';
import { listenerMiddleware } from './listenerMiddleware';

/**
 * Factory rather than a bare singleton, so tests (Stage 10) can create an
 * isolated store per test with custom preloaded state:
 *
 *   const store = setupStore({ auth: { user: mockUser, token: 'x' } });
 *   render(<Provider store={store}><Composer /></Provider>);
 *
 * The listener middleware is prepended so it runs before any other
 * middleware gets a chance to short-circuit the action.
 */
export function setupStore(preloadedState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listenerMiddleware.middleware),
    devTools: import.meta.env.MODE !== 'production',
  });
}

export const store = setupStore();

export default store;
