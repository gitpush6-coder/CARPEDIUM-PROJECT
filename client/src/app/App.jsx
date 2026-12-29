import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppProviders from './providers.jsx';
import AppRouter from './router.jsx';
import BrandLoader from '../components/common/BrandLoader.jsx';
import {
  fetchCurrentUser,
  finishAuthInit,
  syncSessionUser,
  invalidateSession,
} from '../store/slices/authSlice.js';
import { fetchCart, clearCart } from '../store/slices/cartSlice.js';
import { fetchWishlist } from '../store/slices/wishlistSlice.js';
import { authService } from '../features/auth/services/authService.js';
import { registerUnauthorizedHandler } from '../services/apiClient.js';
import { showToast } from '../store/slices/uiSlice.js';

function AppInitializer() {
  const dispatch = useDispatch();
  const initializedRef = useRef(false);
  const { isInitializing, isAuthenticated, user } = useSelector((state) => state.auth);
  const authStateRef = useRef({ isAuthenticated, userId: user?._id || null });

  useEffect(() => {
    authStateRef.current = { isAuthenticated, userId: user?._id || null };
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const safetyTimer = setTimeout(() => {
      dispatch(finishAuthInit());
    }, 6000);

    dispatch(fetchCurrentUser())
      .then((res) => {
        dispatch(fetchCart());
        if (fetchCurrentUser.fulfilled.match(res)) {
          dispatch(fetchWishlist());
        }
      })
      .finally(() => {
        clearTimeout(safetyTimer);
      });
  }, [dispatch]);

  useEffect(() => {
    let syncing = false;

    const revalidateSession = async ({ notifyOnExpire = false } = {}) => {
      if (syncing) return;
      syncing = true;
      try {
        const res = await authService.getCurrentUser();
        const freshUser = res?.data?.user || null;
        const prev = authStateRef.current;
        if (freshUser && String(freshUser._id) !== String(prev.userId || '')) {
          dispatch(syncSessionUser(freshUser));
          dispatch(fetchCart());
          dispatch(fetchWishlist());
        }
      } catch (err) {
        if (err?.response?.status === 401 && authStateRef.current.isAuthenticated) {
          dispatch(invalidateSession());
          dispatch(fetchCart());
          if (notifyOnExpire) {
            dispatch(
              showToast({
                message: 'Your session ended. Please sign in to load your saved bag.',
              })
            );
          }
        }
      } finally {
        syncing = false;
      }
    };

    const unregister = registerUnauthorizedHandler(() => {
      if (authStateRef.current.isAuthenticated) {
        dispatch(invalidateSession());
        dispatch(clearCart());
        dispatch(fetchCart());
        dispatch(
          showToast({
            message: 'Session expired or signed out. Please sign in again.',
          })
        );
      }
    });

    const handleFocus = () => {
      revalidateSession({ notifyOnExpire: true });
    };

    const handleStorage = (event) => {
      if (event.key === 'carpe_diem_auth_event') {
        revalidateSession({ notifyOnExpire: false });
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorage);
    return () => {
      unregister();
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);
    };
  }, [dispatch]);

  return (
    <>
      <BrandLoader isLoading={isInitializing} />
      <AppRouter />
    </>
  );
}

export default function App() {
  return (
    <AppProviders>
      <AppInitializer />
    </AppProviders>
  );
}
