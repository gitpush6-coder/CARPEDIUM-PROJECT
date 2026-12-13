import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../../services/apiClient.js';
import { normalizeProduct } from '../../utils/normalizeProduct.js';
import { logoutUser } from './authSlice.js';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await apiClient.get('/wishlist');
    return (res.data?.data?.items || []).map(normalizeProduct);
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Unable to fetch wishlist');
  }
});

export const syncToggleWishlist = createAsyncThunk(
  'wishlist/syncToggle',
  async (product, { getState, rejectWithValue }) => {
    const { isAuthenticated } = getState().auth;
    const productId = product._id || product.id;
    const exists = getState().wishlist.items.some((item) => item.id === productId);

    if (!isAuthenticated || !/^[0-9a-fA-F]{24}$/.test(String(productId || ''))) {
      return { localProduct: product, mode: 'local' };
    }

    try {
      const res = exists
        ? await apiClient.delete(`/wishlist/items/${productId}`)
        : await apiClient.post('/wishlist/items', { productId });
      return { items: (res.data?.data?.items || []).map(normalizeProduct), mode: 'server' };
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Wishlist update failed');
    }
  }
);

export const syncClearWishlist = createAsyncThunk(
  'wishlist/syncClear',
  async (_, { getState }) => {
    const { isAuthenticated } = getState().auth;
    const current = getState().wishlist.items;
    if (isAuthenticated && current.length > 0) {
      await Promise.all(
        current
          .filter((item) => /^[0-9a-fA-F]{24}$/.test(String(item.id || '')))
          .map((item) => apiClient.delete(`/wishlist/items/${item.id}`).catch(() => {}))
      );
    }
    return [];
  }
);

const initialState = {
  items: [],
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist(state, action) {
      const product = action.payload;
      const exists = state.items.some((item) => item.id === product.id);
      if (exists) {
        state.items = state.items.filter((item) => item.id !== product.id);
      } else {
        state.items.push(product);
      }
    },
    removeFromWishlist(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearWishlist(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(syncToggleWishlist.fulfilled, (state, action) => {
        if (action.payload.mode === 'server') {
          state.items = action.payload.items;
        } else if (action.payload.localProduct) {
          const product = action.payload.localProduct;
          const exists = state.items.some((item) => item.id === product.id);
          state.items = exists
            ? state.items.filter((item) => item.id !== product.id)
            : [...state.items, product];
        }
      })
      .addCase(syncClearWishlist.fulfilled, (state) => {
        state.items = [];
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;
export const selectWishlistItems = (state) => state.wishlist.items;

export default wishlistSlice.reducer;
