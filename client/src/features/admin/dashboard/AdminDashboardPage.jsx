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

  const loadStats = useCallback(() => {
    setIsLoading(true);
    setError('');
    apiClient
      .get('/admin/stats')
      .then((res) => setStats(res.data?.data || null))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load analytics data'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="DASHBOARD OVERVIEW"
        title="Store Analytics & Activity"
        description="Live operational metrics synchronized directly with MongoDB Atlas."
        actions={
          <button
            type="button"
            onClick={loadStats}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-orange-500 hover:text-orange-600"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Paid Revenue"
          value={formatCurrency(stats?.totalPaidRevenue || 0)}
          hint={`Total Order Value: ${formatCurrency(stats?.totalOrderValue || 0)}`}
          icon={IndianRupee}
          accent
        />
        <AdminStatCard
          label="Total Orders"
          value={stats?.totalOrders ?? 0}
          hint="Persisted in MongoDB orders"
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AdminStatCard
          label="Uploaded Designs"
          value={stats?.totalDesigns ?? 0}
          hint="Original customer artwork files"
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
          hint="Pending contact messages"
          icon={MessageSquare}
        />
      </div>

      {/* Charts + Order Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <AdminCard
          title="Sales Revenue Trend"
          subtitle="Daily order value grouped directly from MongoDB orders"
          className="lg:col-span-8"
        >
          <AdminSalesChart data={stats?.dailySales || []} />
        </AdminCard>

        <AdminCard
          title="Order Status Breakdown"
          subtitle="Live distribution across fulfillment states"
          className="lg:col-span-4"
        >
          {!(stats?.ordersByStatus || []).length ? (
            <AdminEmptyState
              icon={ShoppingCart}
              title="No Orders Yet"
              description="Status counts will appear here as soon as orders are created."
            />
          ) : (
            <div className="space-y-3">
              {stats.ordersByStatus.map((row) => (
                <div key={row._id} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0">
                  <AdminStatusBadge status={row._id} />
                  <span className="text-sm font-bold text-slate-900">{row.count}</span>
                </div>
              ))}
            </div>
          )}

          {(stats?.topProducts || []).length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Top Ordered Products
              </p>
              <div className="space-y-2 text-xs">
                {stats.topProducts.map((tp) => (
                  <div key={tp._id} className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-slate-800">{tp._id}</span>
                    <span className="shrink-0 text-slate-500">
                      {tp.unitsSold} units · {formatCurrency(tp.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </AdminCard>
      </div>

      {/* Recent Orders + Customer & Design Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <AdminCard
          title="Recent Orders"
          subtitle="Latest orders recorded in carpe_diem.orders"
          className="lg:col-span-7"
          action={
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700"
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
              description="Orders placed by customers during checkout will populate here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-3">Order</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Total</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50/80">
                      <td className="py-3 pr-3 font-semibold text-slate-900">{order.orderNumber}</td>
                      <td className="py-3 pr-3 text-slate-600">{order.user?.email || 'Customer'}</td>
                      <td className="py-3 pr-3 font-medium text-slate-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3 pr-3">
                        <AdminStatusBadge status={order.orderStatus} />
                      </td>
                      <td className="py-3">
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
          title="Recent Customer &amp; Design Activity"
          subtitle="Latest customer signups and uploaded studio artwork"
          className="lg:col-span-5"
        >
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  New Customers
                </p>
                <Link to="/admin/customers" className="text-xs font-medium text-orange-600">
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
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-800">{c.name}</p>
                        <p className="truncate text-[11px] text-slate-500">{c.email}</p>
                      </div>
                      <AdminStatusBadge status={c.isActive ? 'active' : 'disabled'} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Recent Design Uploads
                </p>
                <Link to="/admin/designs" className="text-xs font-medium text-orange-600">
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
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-800">{d.originalFilename}</p>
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
