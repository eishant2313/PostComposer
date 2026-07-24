import { createSlice, createSelector } from '@reduxjs/toolkit';

const initialState = {
  // Mobile drawer — sidebar slides over content, toggled by the navbar hamburger.
  isMobileSidebarOpen: false,
  // Desktop collapse — sidebar shrinks to icon-only rail to save width.
  isSidebarCollapsed: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openMobileSidebar(state) {
      state.isMobileSidebarOpen = true;
    },
    closeMobileSidebar(state) {
      state.isMobileSidebarOpen = false;
    },
    toggleMobileSidebar(state) {
      state.isMobileSidebarOpen = !state.isMobileSidebarOpen;
    },
    toggleSidebarCollapsed(state) {
      state.isSidebarCollapsed = !state.isSidebarCollapsed;
    },
  },
});

export const {
  openMobileSidebar,
  closeMobileSidebar,
  toggleMobileSidebar,
  toggleSidebarCollapsed,
} = uiSlice.actions;

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------
const selectUiState = (state) => state.ui;

export const selectIsMobileSidebarOpen = createSelector(
  selectUiState,
  (ui) => ui.isMobileSidebarOpen
);
export const selectIsSidebarCollapsed = createSelector(
  selectUiState,
  (ui) => ui.isSidebarCollapsed
);

export default uiSlice.reducer;
