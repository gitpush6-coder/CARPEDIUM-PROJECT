import { Link, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { X } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import { closeMobileMenu } from '../../store/slices/uiSlice.js';
import { logoutUser } from '../../store/slices/authSlice.js';

const MOBILE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Catalog', to: '/catalog' },
  { label: 'Categories', to: '/categories' },
  { label: 'Collections', to: '/collections' },
  { label: 'Customize Your Design', to: '/customize' },
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'Shopping Bag', to: '/cart' },
  { label: 'Contact', to: '/contact' },
];

export default function MobileNavigation() {
  const dispatch = useDispatch();
  const isOpen = useSelector((state) => state.ui.isMobileMenuOpen);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isOpen) return null;

  const close = () => dispatch(closeMobileMenu());

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div className="fixed inset-0 bg-black/50" onClick={close} />
      <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between bg-white p-6">
        <div>
          <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
            <Logo />
            <button type="button" onClick={close} aria-label="Close menu" className="p-1 text-black">
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="mt-6 flex flex-col gap-1">
            {MOBILE_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={close}
                className={({ isActive }) =>
                  `px-2 py-2.5 text-xs font-medium uppercase tracking-[0.14em] ${
                    isActive ? 'bg-neutral-100 text-black' : 'text-neutral-700 hover:text-black'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-neutral-200 pt-4">
          {isAuthenticated ? (
            <div className="space-y-2">
              <Link
                to="/account"
                onClick={close}
                className="block border border-black px-4 py-2.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-black"
              >
                Account ({user?.name?.split(' ')[0] || 'Profile'})
              </Link>
              <button
                type="button"
                onClick={() => {
                  dispatch(logoutUser());
                  close();
                }}
                className="w-full bg-black px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                onClick={close}
                className="border border-black px-3 py-2.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-black"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={close}
                className="bg-black px-3 py-2.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
