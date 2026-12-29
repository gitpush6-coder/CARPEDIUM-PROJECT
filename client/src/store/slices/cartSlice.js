import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../../services/apiClient.js';
import { logoutUser } from './authSlice.js';

const LOCAL_CART_KEY = 'carpe_diem_guest_cart';

function loadLocalCart() {
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalCart(items) {
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function buildCartKey(productId, size, color, customization) {
  if (!customization) {
    return `${productId}__${size || 'default'}__${color || 'default'}__standard`;
  }
  const designId = customization.designId || customization.fileName || 'custom';
  const placement = customization.placement || 'Front Center';
  const method = customization.printMethod || 'DTG';
  const elementsSig =
    Array.isArray(customization.elements) && customization.elements.length > 0
      ? JSON.stringify(
          customization.elements.map((el) => ({
            type: el.type,
            text: el.text || '',
            x: Math.round(el.x || 0),
            y: Math.round(el.y || 0),
            scale: Number((el.scale || 1).toFixed(2)),
            rotation: Math.round(el.rotation || 0),
            fileName: el.fileName || '',
            designId: el.designId || '',
          }))
        )
      : '';
  return `${productId}__${size || 'default'}__${color || 'default'}__${designId}__${placement}__${method}__${elementsSig}`;
}

export function mapServerCart(data) {
  const serverItems = Array.isArray(data?.items) ? data.items : [];
  const items = serverItems.map((item) => {
    const elemCount = Array.isArray(item.customization?.elements)
      ? item.customization.elements.length
      : 0;
    const derivedFileName =
      item.customization?.originalFilename ||
      item.customization?.fileName ||
      (elemCount > 0 ? `Custom Design (${elemCount} layers)` : '');

    const hasCustomData = Boolean(
      item.design ||
        (Array.isArray(item.designReferences) && item.designReferences.length > 0) ||
        elemCount > 0 ||
        item.customization?.originalFilename ||
        item.customization?.fileName
    );

    return {
      key: String(item._id),
      serverItemId: String(item._id),
      productId: item.product?._id || item.product,
      slug: item.product?.slug || '',
      title: item.product?.name || 'Product',
      price: item.unitPrice,
      image: item.product?.images?.[0] || '',
      gallery: item.product?.images || [],
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      customization: hasCustomData
        ? {
            ...item.customization,
            fileName: derivedFileName,
            designId: item.design || null,
            designIds: (item.designReferences || item.customization?.designIds || []).map((id) =>
              typeof id === 'object' ? String(id._id || id) : String(id)
            ),
          }
        : null,
    };
  });

  return {
    items,
    couponCode: data?.couponCode || null,
    summary: data?.summary || null,
  };
}

async function resolveMongoProductId(productId, slug) {
  if (/^[0-9a-fA-F]{24}$/.test(String(productId || ''))) {
    return String(productId);
  }
  if (slug) {
    const res = await apiClient.get(`/products/${encodeURIComponent(slug)}`);
    if (res.data?.data?.product?._id) {
      return String(res.data.data.product._id);
    }
  }
  return null;
}

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await apiClient.get('/cart');
    return mapServerCart(res.data.data);
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Unable to load cart');
  }
});

export const syncAddToCart = createAsyncThunk(
  'cart/syncAdd',
  async (payload, { rejectWithValue }) => {
    try {
      const mongoId = await resolveMongoProductId(payload.productId, payload.slug);
      if (!mongoId) {
        return rejectWithValue('Invalid product reference');
      }
      const res = await apiClient.post('/cart/items', {
        productId: mongoId,
        size: payload.size || 'N/A',
        color: payload.color || 'N/A',
        quantity: payload.quantity || 1,
        designId: payload.customization?.designId || null,
        customization: payload.customization || null,
      });
      return mapServerCart(res.data.data);
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Failed to save item to bag');
    }
  }
);

export const syncUpdateCartQuantity = createAsyncThunk(
  'cart/syncUpdateQuantity',
  async ({ key, serverItemId, quantity }, { getState, dispatch, rejectWithValue }) => {
    const targetId = serverItemId || key;
    if (/^[0-9a-fA-F]{24}$/.test(String(targetId || ''))) {
      try {
        const res = await apiClient.patch(`/cart/items/${targetId}`, { quantity });
        return mapServerCart(res.data.data);
      } catch (err) {
        return rejectWithValue(err?.response?.data?.message || 'Failed to update quantity');
      }
    }
    dispatch(updateQuantity({ key, quantity }));
    return {
      items: getState().cart.items,
      couponCode: getState().cart.couponCode,
      summary: getState().cart.serverSummary,
    };
  }
);

export const syncRemoveCartItem = createAsyncThunk(
  'cart/syncRemoveItem',
  async ({ key, serverItemId }, { getState, dispatch, rejectWithValue }) => {
    const targetId = serverItemId || key;
    if (/^[0-9a-fA-F]{24}$/.test(String(targetId || ''))) {
      try {
        const res = await apiClient.delete(`/cart/items/${targetId}`);
        return mapServerCart(res.data.data);
      } catch (err) {
        return rejectWithValue(err?.response?.data?.message || 'Failed to remove item');
      }
    }
    dispatch(removeFromCart(key));
    return {
      items: getState().cart.items,
      couponCode: getState().cart.couponCode,
      summary: getState().cart.serverSummary,
    };
  }
);

export const syncClearCart = createAsyncThunk(
  'cart/syncClear',
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiClient.delete('/cart');
      return mapServerCart(res.data.data);
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Failed to clear bag');
    }
  }
);

export const syncApplyCartCoupon = createAsyncThunk(
  'cart/syncApplyCoupon',
  async (code, { rejectWithValue }) => {
    try {
      const res = await apiClient.post('/cart/coupon', { code: code.trim() });
      return mapServerCart(res.data.data);
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Invalid or expired coupon code');
    }
  }
);

export const syncRemoveCartCoupon = createAsyncThunk(
  'cart/syncRemoveCoupon',
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiClient.delete('/cart/coupon');
      return mapServerCart(res.data.data);
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Unable to remove coupon');
    }
  }
);

export const mergeGuestCartWithServer = createAsyncThunk(
  'cart/mergeGuestCart',
  async (_, { getState }) => {
    const localItems = getState().cart.items;
    try {
      for (const item of localItems) {
        if (!item.serverItemId) {
          const mongoId = await resolveMongoProductId(item.productId, item.slug);
          if (mongoId) {
            try {
              await apiClient.post('/cart/items', {
                productId: mongoId,
                size: item.size,
                color: item.color,
                quantity: item.quantity,
                designId: item.customization?.designId || null,
                customization: item.customization || null,
              });
            } catch {
              await apiClient.post('/cart/items', {
                productId: mongoId,
                size: item.size,
                color: item.color,
                quantity: item.quantity,
                designId: null,
                customization: item.customization || null,
              }).catch(() => {});
            }
          }
        }
      }
      const res = await apiClient.post('/cart/merge');
      return mapServerCart(res.data.data);
    } catch {
      try {
        const res = await apiClient.get('/cart');
        return mapServerCart(res.data.data);
      } catch {
        return null;
      }
    }
  }
);

const initialState = {
  items: loadLocalCart(),
  couponCode: null,
  serverSummary: null,
  isSyncing: false,
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const {
        productId,
        slug,
        title,
        price,
        image,
        size = 'M',
        color = 'Jet Black',
        quantity = 1,
        customization = null,
      } = action.payload;

      const key = buildCartKey(productId, size, color, customization);
      const existing = state.items.find((item) => item.key === key);

      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({
          key,
          productId,
          slug,
          title,
          price,
          image,
          size,
          color,
          quantity,
          customization,
        });
      }
      saveLocalCart(state.items);
    },
    updateQuantity(state, action) {
      const { key, quantity } = action.payload;
      const item = state.items.find((entry) => entry.key === key);
      if (!item) return;
      if (quantity <= 0) {
        state.items = state.items.filter((entry) => entry.key !== key);
      } else {
        item.quantity = quantity;
      }
      saveLocalCart(state.items);
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.key !== action.payload);
      saveLocalCart(state.items);
    },
    clearCart(state) {
      state.items = [];
      state.couponCode = null;
      state.serverSummary = null;
      saveLocalCart([]);
    },
    setCouponCode(state, action) {
      state.couponCode = action.payload;
    },
  },
  extraReducers: (builder) => {
    const applyServerState = (state, payload) => {
      if (!payload) return;
      state.items = payload.items;
      state.couponCode = payload.couponCode;
      state.serverSummary = payload.summary;
      state.error = null;
      saveLocalCart(state.items);
    };

    builder
      .addCase(fetchCart.fulfilled, (state, action) => {
        applyServerState(state, action.payload);
      })
      .addCase(syncAddToCart.pending, (state) => {
        state.isSyncing = true;
        state.error = null;
      })
      .addCase(syncAddToCart.fulfilled, (state, action) => {
        state.isSyncing = false;
        applyServerState(state, action.payload);
      })
      .addCase(syncAddToCart.rejected, (state, action) => {
        state.isSyncing = false;
        state.error = action.payload;
      })
      .addCase(syncUpdateCartQuantity.fulfilled, (state, action) => {
        applyServerState(state, action.payload);
      })
      .addCase(syncRemoveCartItem.fulfilled, (state, action) => {
        applyServerState(state, action.payload);
      })
      .addCase(syncClearCart.fulfilled, (state, action) => {
        applyServerState(state, action.payload);
      })
      .addCase(syncApplyCartCoupon.fulfilled, (state, action) => {
        applyServerState(state, action.payload);
      })
      .addCase(syncRemoveCartCoupon.fulfilled, (state, action) => {
        applyServerState(state, action.payload);
      })
      .addCase(mergeGuestCartWithServer.fulfilled, (state, action) => {
        if (action.payload) {
          applyServerState(state, action.payload);
        }
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.items = [];
        state.couponCode = null;
        state.serverSummary = null;
        saveLocalCart([]);
      });
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  setCouponCode,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
export const selectCartSummary = (state) => state.cart.serverSummary;

export default cartSlice.reducer;
