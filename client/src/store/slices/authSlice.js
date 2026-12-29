import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../features/auth/services/authService.js';

function broadcastAuthChange(type) {
  try {
    localStorage.setItem('carpe_diem_auth_event', JSON.stringify({ type, at: Date.now() }));
  } catch {
    // Ignore storage errors
  }
}

function extractErrorMessage(error, fallbackMessage) {
  return error?.response?.data?.message || error?.message || fallbackMessage;
}

export const registerUser = createAsyncThunk(
  'auth/register',
  async ({ name, email, password, phone }, { rejectWithValue }) => {
    try {
      const result = await authService.register({ name, email, password, phone });
      broadcastAuthChange('login');
      return result.data.user;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Registration failed'));
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const result = await authService.login({ email, password });
      broadcastAuthChange('login');
      return result.data.user;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Login failed'));
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const result = await authService.getCurrentUser();
      return result.data.user;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Not authenticated'));
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      broadcastAuthChange('logout');
      return null;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Logout failed'));
    }
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    finishAuthInit(state) {
      state.isInitializing = false;
    },
    syncSessionUser(state, action) {
      state.user = action.payload || null;
      state.isAuthenticated = Boolean(action.payload);
      state.isInitializing = false;
    },
    invalidateSession(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.isInitializing = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.isInitializing = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.isInitializing = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.isInitializing = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAuthError, finishAuthInit, syncSessionUser, invalidateSession } = authSlice.actions;
export default authSlice.reducer;
