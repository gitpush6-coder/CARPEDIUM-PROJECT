import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingCart,
  Package,
  Users,
  FileImage,
  MessageSquare,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  Award,
} from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminStatusBadge,
  AdminSalesChart,
  AdminEmptyState,
} from '../components/AdminUI.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAuthForbidden, setIsAuthForbidden] = useState(false);

  const loadStats = useCallback(() => {
    setIsLoading(true);
    setError('');
    setIsAuthForbidden(false);
    apiClient
      .get('/admin/stats')
      .then((res) => setStats(res.data?.data || null))
      .catch((err) => {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          setIsAuthForbidden(true);
          setError(
            'Admin session is inactive or replaced by a customer login in another tab. Please sign in with admin credentials.'
          );
          return;
        }
        setError(err?.response?.data?.message || 'Unable to load analytics data');
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const statusRows = stats?.ordersByStatus || [];
  const totalOrdersCount = statusRows.reduce((sum, r) => sum + Number(r.count || 0), 0) || 1;
  const topProducts = stats?.topProducts || [];
  const maxTopUnits = Math.max(...topProducts.map((p) => Number(p.unitsSold || 0)), 1);

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="DASHBOARD OVERVIEW"
        title="Store Analytics & Activity"
        description="Live revenue, orders, inventory alerts, and custom print metrics from MongoDB Atlas."
        actions={
          <button
            type="button"
            onClick={loadStats}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#1F2937] shadow-2xs transition-colors hover:border-[#F97316] hover:text-[#F97316]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        }
      />

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          <span>{error}</span>
          {isAuthForbidden && (
            <Link
              to="/admin/login"
              className="rounded-lg bg-red-700 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-red-800"
            >
              Sign in as Admin
            </Link>
          )}
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Paid Revenue"
          value={formatCurrency(stats?.totalPaidRevenue || 0)}
          hint={`Gross Order Value: ${formatCurrency(stats?.totalOrderValue || 0)}`}
          icon={IndianRupee}
          accent
        />
        <AdminStatCard
          label="Total Orders"
          value={stats?.totalOrders ?? 0}
          hint="Live in carpe_diem.orders"
          icon={ShoppingCart}
        />
        <AdminStatCard
          label="Active Products"
          value={stats?.totalProducts ?? 0}
          hint={`${stats?.totalCategories ?? 0} Categories · ${stats?.totalCollections ?? 0} Collections`}
          icon={Package}
        />
        <AdminStatCard
          label="Customers"
          value={stats?.totalCustomers ?? 0}
          hint="Registered customer accounts"
          icon={Users}
        />
      </div>

      {/* Operations KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AdminStatCard
          label="Uploaded Designs"
          value={stats?.totalDesigns ?? 0}
          hint="Original customer print files"
          icon={FileImage}
        />
        <AdminStatCard
          label="Low Stock Alerts"
          value={stats?.lowStockCount ?? 0}
          hint="Active products with <= 10 units"
          icon={AlertTriangle}
        />
        <AdminStatCard
          label="Open Enquiries"
          value={stats?.openEnquiries ?? 0}
          hint="Pending contact submissions"
          icon={MessageSquare}
        />
      </div>

      {/* Revenue Chart + Order Breakdown & Best-Selling Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <AdminCard
          title="Revenue Overview"
          subtitle="Daily sales trend grouped from MongoDB orders"
          className="lg:col-span-8"
          action={
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:underline"
            >
              <span>Full Reports</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <AdminSalesChart data={stats?.dailySales || []} />
        </AdminCard>

        <AdminCard
          title="Orders & Best Sellers"
          subtitle="Fulfillment mix and top ordered SKUs"
          className="lg:col-span-4"
        >
          {!statusRows.length ? (
            <AdminEmptyState
              icon={ShoppingCart}
              title="No Orders Yet"
              description="Order status counts will populate automatically as orders are placed."
            />
          ) : (
            <div className="space-y-3">
              {statusRows.map((row) => {
                const pct = Math.round((Number(row.count || 0) / totalOrdersCount) * 100);
                return (
                  <div key={row._id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <AdminStatusBadge status={row._id} />
                      <span className="font-bold text-[#1F2937]">
                        {row.count} <span className="font-normal text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${Math.max(4, pct)}%` }}
                        className="h-full rounded-full bg-[#F97316]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-6 border-t border-[#E5E7EB] pt-4">
            <div className="mb-3 flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-[#F97316]" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Best-Selling Products
              </p>
            </div>
            {!topProducts.length ? (
              <p className="text-xs text-slate-500">No ordered units recorded yet.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {topProducts.map((tp, idx) => {
                  const barPct = Math.round((Number(tp.unitsSold || 0) / maxTopUnits) * 100);
                  return (
                    <div key={tp._id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-[#1F2937]">
                          {idx + 1}. {tp._id}
                        </span>
                        <span className="shrink-0 text-[11px] font-medium text-slate-500">
                          {tp.unitsSold}u · {formatCurrency(tp.revenue)}
                        </span>
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100">
                        <div style={{ width: `${barPct}%` }} className="h-full rounded-full bg-[#080D1B]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </AdminCard>
      </div>

      {/* Recent Orders + Recent Customer & Design Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <AdminCard
          title="Recent Orders"
          subtitle="Latest orders recorded in carpe_diem.orders"
          className="lg:col-span-7"
          action={
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:underline"
            >
              <span>Manage All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {!(stats?.recentOrders || []).length ? (
            <AdminEmptyState
              icon={ShoppingCart}
              title="No Orders Recorded"
              description="Orders placed during checkout will populate here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F8F9FC] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-3 py-2.5">Order</th>
                    <th className="px-3 py-2.5">Customer</th>
                    <th className="px-3 py-2.5">Total</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-[#F8F9FC]">
                      <td className="px-3 py-3 font-semibold text-[#1F2937]">{order.orderNumber}</td>
                      <td className="px-3 py-3 text-slate-600">{order.user?.email || 'Customer'}</td>
                      <td className="px-3 py-3 font-semibold text-[#1F2937]">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-3 py-3">
                        <AdminStatusBadge status={order.orderStatus} />
                      </td>
                      <td className="px-3 py-3">
                        <AdminStatusBadge status={order.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>

        <AdminCard
          title="Recent Customer & Design Activity"
          subtitle="Latest signups and uploaded studio artwork"
          className="lg:col-span-5"
        >
          <div className="space-y-5">
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  New Customers
                </p>
                <Link to="/admin/customers" className="text-xs font-semibold text-[#F97316] hover:underline">
                  View all
                </Link>
              </div>
              {!(stats?.recentCustomers || []).length ? (
                <p className="text-xs text-slate-500">No customers registered yet.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {stats.recentCustomers.map((c) => (
                    <li
                      key={c._id}
                      className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#1F2937]">{c.name}</p>
                        <p className="truncate text-[11px] text-slate-500">{c.email}</p>
                      </div>
                      <AdminStatusBadge status={c.isActive ? 'active' : 'disabled'} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-[#E5E7EB] pt-4">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Recent Design Uploads
                </p>
                <Link to="/admin/designs" className="text-xs font-semibold text-[#F97316] hover:underline">
                  Review all
                </Link>
              </div>
              {!(stats?.recentDesigns || []).length ? (
                <p className="text-xs text-slate-500">No artwork uploaded yet.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {stats.recentDesigns.map((d) => (
                    <li
                      key={d._id}
                      className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#1F2937]">{d.originalFilename}</p>
                        <p className="truncate text-[11px] text-slate-500">
                          {d.placement} · {d.user?.email || 'Guest'}
                        </p>
                      </div>
                      <AdminStatusBadge status={d.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
