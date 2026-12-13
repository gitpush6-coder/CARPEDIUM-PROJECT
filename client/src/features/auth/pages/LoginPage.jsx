import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { loginUser, clearAuthError } from '../../../store/slices/authSlice.js';
import { mergeGuestCartWithServer } from '../../../store/slices/cartSlice.js';
import { fetchWishlist } from '../../../store/slices/wishlistSlice.js';
import { authService } from '../services/authService.js';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, isLoading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotForm, setShowForgotForm] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');

  const redirectTarget =
    searchParams.get('redirect') || location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) {
      const target =
        redirectTarget === '/' && user?.role === 'admin' ? '/admin' : redirectTarget;
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate, redirectTarget]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(result)) {
      setPassword('');
      await dispatch(mergeGuestCartWithServer());
      dispatch(fetchWishlist());
      const target =
        redirectTarget === '/' && result.payload?.role === 'admin' ? '/admin' : redirectTarget;
      navigate(target, { replace: true });
    }
  };

  const handleForgotPassword = async () => {
    setForgotMessage('');
    if (!email.trim()) {
      setForgotMessage('Enter your email address above first.');
      return;
    }
    try {
      const res = await authService.forgotPassword(email.trim());
      setForgotMessage(res.message);
    } catch (err) {
      setForgotMessage(err?.response?.data?.message || 'Unable to process reset request.');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-white px-4 py-12 text-black">
      <div className="w-full max-w-md border border-neutral-200 p-8">
        <div className="mb-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
            CARPE DIEM
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign In</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Access your account, saved bag, and custom printing orders.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium uppercase tracking-wider">
              Email or Username
            </label>
            <input
              id="login-email"
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-neutral-300 px-3 py-2.5 text-sm text-black outline-none focus:border-black"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium uppercase tracking-wider">
              Password
            </label>
            <div className="relative mt-2">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-neutral-300 px-3 py-2.5 pr-10 text-sm text-black outline-none focus:border-black"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowForgotForm((prev) => !prev)}
              className="text-xs text-neutral-600 underline underline-offset-4 hover:text-black"
            >
              Forgot password?
            </button>
          </div>

          {showForgotForm && (
            <div className="space-y-2 border border-neutral-200 bg-neutral-50 p-3 text-xs">
              <p className="text-neutral-600">
                Enter your email above and click below to generate a password reset token.
              </p>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="border border-black px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-black hover:bg-black hover:text-white"
              >
                Request Reset
              </button>
              {forgotMessage && <p className="text-neutral-700">{forgotMessage}</p>}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-black px-4 py-3 text-xs font-medium uppercase tracking-[0.15em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          New to Carpe Diem?{' '}
          <Link
            to={
              redirectTarget !== '/'
                ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
                : '/register'
            }
            className="font-medium text-black underline underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
