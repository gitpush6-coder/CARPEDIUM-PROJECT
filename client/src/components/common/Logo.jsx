import { Link } from 'react-router-dom';

export default function Logo({ className = '' }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 text-black no-underline ${className}`}
    >
      <span className="flex h-7 w-7 items-center justify-center bg-black text-[11px] font-bold tracking-wider text-white">
        CD
      </span>
      <span className="text-base font-semibold uppercase tracking-[0.22em]">
        CARPE DIEM
      </span>
    </Link>
  );
}
