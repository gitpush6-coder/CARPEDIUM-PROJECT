import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button.jsx';

export default function ApiErrorBanner({ error, onRetry }) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
        <div>
          <p className="font-medium">{error.message}</p>
          {error.kind === 'database_unavailable' && (
            <p className="mt-0.5 text-xs text-red-700">
              If MONGODB_URI is already configured in server/.env, verify your current IP address is whitelisted in MongoDB Atlas Network Access.
            </p>
          )}
          {error.kind === 'unauthorized' && (
            <p className="mt-0.5 text-xs text-red-700">
              Please sign in to access your saved cart, orders, and checkout.
            </p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {error.kind === 'unauthorized' && (
          <Link
            to="/login"
            className="bg-black px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-neutral-800"
          >
            Sign In
          </Link>
        )}
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry} className="shrink-0">
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </Button>
        )}
      </div>
    </div>
  );
}
