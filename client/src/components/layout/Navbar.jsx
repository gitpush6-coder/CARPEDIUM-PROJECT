import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Heart, ShoppingBag, Menu, User, LogOut } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import SearchBar from '../common/SearchBar.jsx';
import { selectCartCount } from '../../store/slices/cartSlice.js';
import { selectWishlistItems } from '../../store/slices/wishlistSlice.js';
import { openMobileMenu, toggleSearch, closeSearch } from '../../store/slices/uiSlice.js';
import { logoutUser } from '../../store/slices/authSlice.js';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Catalog', to: '/catalog' },
  { label: 'Collections', to: '/collections' },
  { label: 'Customize', to: '/customize' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const cartCount = useSelector(selectCartCount);
  const wishlistCount = useSelector(selectWishlistItems).length;
  const isSearchOpen = useSelector((state) => state.ui.isSearchOpen);
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleSearchSubmit = (val) => {
    const trimmed = val.trim();
    dispatch(closeSearch());
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <header className="animate-cd-slide-down sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur transition-shadow duration-300">
      <div className="border-b border-neutral-900 bg-black px-4 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-white">
        Custom Printing Studio · Original Customer PDFs Preserved · Free Shipping Over ₹2,500
      </div>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => dispatch(openMobileMenu())}
            aria-label="Open navigation menu"
            className="p-1.5 text-black transition-transform active:scale-95 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Logo />
        </div>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `relative py-1 text-[13px] font-medium uppercase tracking-[0.14em] transition-colors after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-black after:transition-transform after:duration-300 ${
                  isActive
                    ? 'text-black after:scale-x-100'
                    : 'text-neutral-600 hover:text-black after:scale-x-0 hover:after:scale-x-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => dispatch(toggleSearch())}
            aria-label="Toggle search"
            className="p-2 text-neutral-700 transition-transform duration-200 hover:scale-105 hover:text-black active:scale-95"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative p-2 text-neutral-700 transition-transform duration-200 hover:scale-105 hover:text-black active:scale-95"
          >
            <Heart className="h-4 w-4" />
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center bg-black px-1 text-[10px] font-medium text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping Bag"
            className="relative p-2 text-neutral-700 transition-transform duration-200 hover:scale-105 hover:text-black active:scale-95"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center bg-black px-1 text-[10px] font-medium text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <span className="hidden h-5 w-px bg-neutral-200 sm:inline-block" />

          {isAuthenticated ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/account"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-black hover:bg-neutral-100"
              >
                <User className="h-3.5 w-3.5" />
                <span>{user?.name?.split(' ')[0] || 'Account'}</span>
              </Link>
              <button
                type="button"
                onClick={() => dispatch(logoutUser())}
                aria-label="Logout"
                className="p-1.5 text-neutral-600 hover:text-black"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-black hover:bg-neutral-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="border border-black bg-black px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-neutral-800"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {isSearchOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl">
            <SearchBar
              value={query}
              onChange={setQuery}
              onSubmit={handleSearchSubmit}
              onClear={() => setQuery('')}
            />
          </div>
        </div>
      )}
    </header>
  );
}
