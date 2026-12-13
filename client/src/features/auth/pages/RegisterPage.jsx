import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { registerUser, clearAuthError } from '../../../store/slices/authSlice.js';
import { mergeGuestCartWithServer } from '../../../store/slices/cartSlice.js';
import { fetchWishlist } from '../../../store/slices/wishlistSlice.js';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isLoading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const redirectTarget = searchParams.get('redirect') || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTarget]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    if (!acceptTerms) {
      setLocalError('Please accept the Terms and Conditions to continue.');
      return;
    }

    const result = await dispatch(
      registerUser({
        name,
        email,
        password,
        phone: phone.trim() || undefined,
      })
    );
    if (registerUser.fulfilled.match(result)) {
      setPassword('');
      setConfirmPassword('');
      await dispatch(mergeGuestCartWithServer());
      dispatch(fetchWishlist());
      navigate(redirectTarget, { replace: true });
    }
  };

  const displayError = localError || error;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-white px-4 py-12 text-black">
      <div className="w-full max-w-md border border-neutral-200 p-8">
        <div className="mb-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
            CARPE DIEM
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Create Account</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Register to upload custom designs, save addresses, and complete checkout.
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
            <label htmlFor="register-name" className="block text-xs font-medium uppercase tracking-wider">
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full border border-neutral-300 px-3 py-2.5 text-sm text-black outline-none focus:border-black"
              placeholder="Your name"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="block text-xs font-medium uppercase tracking-wider">
              Email
            </label>
            <input
              id="register-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-neutral-300 px-3 py-2.5 text-sm text-black outline-none focus:border-black"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="register-phone" className="block text-xs font-medium uppercase tracking-wider">
              Mobile Number (Optional)
            </label>
            <input
              id="register-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-2 w-full border border-neutral-300 px-3 py-2.5 text-sm text-black outline-none focus:border-black"
              placeholder="+91 98765 43210"
            />
          </div>

          <div>
            <label htmlFor="register-password" className="block text-xs font-medium uppercase tracking-wider">
              Password
            </label>
            <div className="relative mt-2">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-neutral-300 px-3 py-2.5 pr-10 text-sm text-black outline-none focus:border-black"
                placeholder="Min 8 chars, upper, lower, number"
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

          <div>
            <label htmlFor="register-confirm-password" className="block text-xs font-medium uppercase tracking-wider">
              Confirm Password
            </label>
            <input
              id="register-confirm-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-2 w-full border border-neutral-300 px-3 py-2.5 text-sm text-black outline-none focus:border-black"
              placeholder="Re-enter your password"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-neutral-600">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 accent-black"
            />
            <span>
              I agree to the Carpe Diem Terms &amp; Conditions and custom artwork printing policy.
            </span>
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-black px-4 py-3 text-xs font-medium uppercase tracking-[0.15em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          Already have an account?{' '}
          <Link
            to={
              redirectTarget !== '/'
                ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                : '/login'
            }
            className="font-medium text-black underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
