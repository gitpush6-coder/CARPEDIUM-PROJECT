import { Link } from 'react-router-dom';
import Logo from '../common/Logo.jsx';
import Reveal from '../common/Reveal.jsx';

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white text-black">
      <Reveal>
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="space-y-3">
            <Logo />
            <p className="text-sm leading-relaxed text-neutral-600">
              Custom printing, heavyweight essentials, and personalized studio products. Original customer PDFs preserved at print resolution.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em]">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600">
              <li><Link to="/categories" className="hover:text-black">Categories</Link></li>
              <li><Link to="/orders" className="hover:text-black">My Orders</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em]">Studio Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600">
              <li><span>PDF &amp; 300 DPI Print Guidelines</span></li>
              <li><span>Bulk &amp; Team Orders</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-neutral-200 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} CARPE DIEM. All rights reserved.</p>
          <p className="uppercase tracking-[0.12em]">Luxury + Streetwear Custom Print Atelier</p>
        </div>
        </div>
      </Reveal>
    </footer>
  );
}
