import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './Navbar.jsx';
import MobileNavigation from './MobileNavigation.jsx';
import Footer from './Footer.jsx';
import { clearToast } from '../../store/slices/uiSlice.js';

export default function MainLayout() {
  const dispatch = useDispatch();
  const location = useLocation();
  const toast = useSelector((state) => state.ui.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dispatch(clearToast()), 3000);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-black">
      <Navbar />
      <MobileNavigation />
      <main className="flex-1">
        <div key={location.pathname} className="animate-cd-page">
          <Outlet />
        </div>
      </main>
      <Footer />
      {toast && (
        <div
          role="status"
          className="animate-cd-fade-up fixed bottom-5 right-5 z-50 border border-black bg-black px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white shadow-lg"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
