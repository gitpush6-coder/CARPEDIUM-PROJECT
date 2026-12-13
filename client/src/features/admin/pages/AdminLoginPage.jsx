import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { loginUser, logoutUser, clearAuthError } from '../../../store/slices/authSlice.js';

export default function AdminLoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [roleError, setRoleError] = useState('');

  const fromPath = location.state?.from?.pathname;
  const redirectTarget =
    fromPath && fromPath.startsWith('/admin') && fromPath !== '/admin/login' ? fromPath : '/admin';

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, user, navigate, redirectTarget]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setRoleError('');
    const result = await dispatch(loginUser({ email: email.trim(), password }));
    if (loginUser.fulfilled.match(result)) {
      setPassword('');
      if (result.payload?.role === 'admin') {
        navigate(redirectTarget, { replace: true });
      } else {
        await dispatch(logoutUser());
        setRoleError('Access denied: Administrator role is required to enter the Admin Dashboard.');
      }
    }
  };

  const displayError = roleError || error;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-white px-4 py-12 text-black">
      <div className="w-full max-w-md border border-neutral-200 p-8">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 border border-black bg-black px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>ADMIN PORTAL</span>
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">Admin Sign In</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Authenticate with administrator credentials to manage products, orders, and uploaded designs.
          </p>
        </div>

        {displayError && (
          <div
            role="alert"
            className="mb-6 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="admin-login-email"
              className="block text-xs font-medium uppercase tracking-wider"
            >
              Admin Username / Email
            </label>
            <input
              id="admin-login-email"
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-neutral-300 px-3 py-2.5 text-sm text-black outline-none focus:border-black"
              placeholder="Enter admin username or email"
            />
          </div>

          <div>
            <label
              htmlFor="admin-login-password"
              className="block text-xs font-medium uppercase tracking-wider"
            >
              Password
            </label>
            <div className="relative mt-2">
              <input
                id="admin-login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-neutral-300 px-3 py-2.5 pr-10 text-sm text-black outline-none focus:border-black"
                placeholder="Enter password"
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

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-black px-4 py-3 text-xs font-medium uppercase tracking-[0.15em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? 'Verifying Admin Session...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-neutral-200 pt-4 text-xs text-neutral-600">
          <Link to="/" className="underline underline-offset-4 hover:text-black">
            Return to Storefront
          </Link>
          <Link to="/login" className="underline underline-offset-4 hover:text-black">
            Customer Login
          </Link>
        </div>
      </div>
    </div>
  );
}
