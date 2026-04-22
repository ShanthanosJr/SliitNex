import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  listings: [],
  loading: false,
  error: null,
  lastFetched: null,
  cacheExpiry: 30000, // 30 seconds cache
};

const marketplaceSlice = createSlice({
  name: 'marketplace',
  initialState,
  reducers: {
    setListings: (state, action) => {
      state.listings = action.payload;
      state.lastFetched = Date.now();
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    addListing: (state, action) => {
      state.listings.unshift(action.payload);
      state.lastFetched = Date.now();
    },
    updateListing: (state, action) => {
      const index = state.listings.findIndex(l => l.id === action.payload.id);
      if (index !== -1) {
        state.listings[index] = action.payload;
      }
    },
    removeListing: (state, action) => {
      state.listings = state.listings.filter(l => l.id !== action.payload);
    },
    invalidateCache: (state) => {
      state.lastFetched = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setListings,
  setLoading,
  setError,
  addListing,
  updateListing,
  removeListing,
  invalidateCache,
  clearError,
} = marketplaceSlice.actions;

export const selectListings = (state) => state.marketplace.listings;
export const selectLoading = (state) => state.marketplace.loading;
export const selectError = (state) => state.marketplace.error;
export const selectLastFetched = (state) => state.marketplace.lastFetched;

export default marketplaceSlice.reducer;
