import { useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Layers,
  Award,
  ShoppingCart,
  FileImage,
  Users,
  Ticket,
  MessageSquare,
  Boxes,
  CreditCard,
  Star,
  BarChart3,
  Settings,
  UserCog,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { logoutUser } from '../store/slices/authSlice.js';

const SIDEBAR_GROUPS = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
      { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
    ],
  },
  {
    group: 'Catalog',
    items: [
      { label: 'Products', to: '/admin/products', icon: Package },
      { label: 'Categories', to: '/admin/categories', icon: FolderTree },
      { label: 'Collections', to: '/admin/collections', icon: Layers },
      { label: 'Brands', to: '/admin/brands', icon: Award },
      { label: 'Inventory', to: '/admin/inventory', icon: Boxes },
    ],
  },
  {
    group: 'Orders & Studio',
    items: [
      { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
      { label: 'Designs', to: '/admin/designs', icon: FileImage },
      { label: 'Payments', to: '/admin/payments', icon: CreditCard },
      { label: 'Coupons', to: '/admin/coupons', icon: Ticket },
    ],
  },
  {
    group: 'Customers',
    items: [
      { label: 'Customers', to: '/admin/customers', icon: Users },
      { label: 'Reviews', to: '/admin/reviews', icon: Star },
      { label: 'Enquiries', to: '/admin/enquiries', icon: MessageSquare },
    ],
  },
  {
    group: 'System',
    items: [
      { label: 'Store Settings', to: '/admin/settings', icon: Settings },
      { label: 'Admin Profile', to: '/admin/profile', icon: UserCog },
    ],
  },
];

const ALL_ITEMS = SIDEBAR_GROUPS.flatMap((g) => g.items);

export default function AdminLayout() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem =
    ALL_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) || ALL_ITEMS[0];

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-[#1F2937]">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Fixed Dark Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-800 bg-[#080D1B] text-slate-300 transition-all duration-300 ${
          mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'lg:w-20' : 'lg:w-64'}`}
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-4">
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-xs font-bold tracking-wider text-white shadow-sm">
              CD
            </div>
            {!collapsed && (
              <div className="truncate">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                  CARPE DIEM
                </p>
                <p className="text-[10px] font-medium uppercase tracking-wider text-orange-400">
                  Admin Studio
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:inline-flex"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Nav Items */}
        <nav aria-label="Admin sidebar navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {SIDEBAR_GROUPS.map((section) => (
            <div key={section.group}>
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  {section.group}
                </p>
              )}
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={Boolean(item.end)}
                        title={item.label}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `group flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                            isActive
                              ? 'bg-orange-500 text-white shadow-sm'
                              : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                          } ${collapsed ? 'lg:justify-center lg:px-2' : ''}`
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Logout Button */}
        <div className="shrink-0 border-t border-slate-800 p-3">
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 ${
              collapsed ? 'lg:justify-center lg:px-2' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-300 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:border-orange-400 hover:text-orange-600 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-orange-600">
                CARPE DIEM / ADMIN
              </p>
              <h2 className="text-sm font-semibold text-slate-900">{activeItem.label}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Atlas Connected
            </span>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-orange-500 hover:text-orange-600"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Storefront</span>
            </Link>

            <Link
              to="/admin/profile"
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs hover:border-orange-400"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-orange-500 text-[10px] font-bold text-white">
                {(user?.name?.[0] || 'A').toUpperCase()}
              </div>
              <div className="hidden text-left md:block">
                <p className="font-semibold leading-none text-slate-900">{user?.name || 'Admin'}</p>
                <p className="mt-0.5 text-[10px] leading-none text-slate-500">{user?.email}</p>
              </div>
            </Link>
          </div>
        </header>

        {/* Active Admin Module */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
