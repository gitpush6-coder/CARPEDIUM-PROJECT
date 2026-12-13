import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppProviders from './providers.jsx';
import AppRouter from './router.jsx';
import BrandLoader from '../components/common/BrandLoader.jsx';
import { fetchCurrentUser, finishAuthInit } from '../store/slices/authSlice.js';
import { fetchCart } from '../store/slices/cartSlice.js';
import { fetchWishlist } from '../store/slices/wishlistSlice.js';

function AppInitializer() {
  const dispatch = useDispatch();
  const initializedRef = useRef(false);
  const isInitializing = useSelector((state) => state.auth.isInitializing);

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
