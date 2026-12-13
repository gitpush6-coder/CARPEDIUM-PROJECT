import { Outlet, Link } from 'react-router-dom';
import Logo from '../components/common/Logo.jsx';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-black">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Logo />
          <Link
            to="/"
            className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-600 hover:text-black"
          >
            Back to Storefront
          </Link>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
