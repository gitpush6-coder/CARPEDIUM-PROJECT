import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isMobileMenuOpen: false,
  isSearchOpen: false,
  searchQuery: '',
  toast: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openMobileMenu(state) {
      state.isMobileMenuOpen = true;
    },
    closeMobileMenu(state) {
      state.isMobileMenuOpen = false;
    },
    toggleSearch(state) {
      state.isSearchOpen = !state.isSearchOpen;
    },
    closeSearch(state) {
      state.isSearchOpen = false;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    showToast(state, action) {
      state.toast = action.payload;
    },
    clearToast(state) {
      state.toast = null;
    },
  },
});

export const {
  openMobileMenu,
  closeMobileMenu,
  toggleSearch,
  closeSearch,
  setSearchQuery,
  showToast,
  clearToast,
} = uiSlice.actions;

export default uiSlice.reducer;
