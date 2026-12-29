import { useState, useEffect, useCallback, useMemo } from 'react';
import { Users, Search, Eye, ShoppingBag, UserCheck } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminEmptyState,
  AdminStatusBadge,
} from '../components/AdminUI.jsx';
import CustomerProfileDrawer from '../components/CustomerProfileDrawer.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [cRes, oRes] = await Promise.all([
        apiClient.get('/admin/customers'),
        apiClient.get('/admin/orders'),
      ]);
      setCustomers(cRes.data?.data?.items || []);
      setOrders(oRes.data?.data?.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load customers');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const ordersByCustomerId = useMemo(() => {
    const map = new Map();
    for (const o of orders) {
      const uid = o.user?._id || o.user;
      if (!uid) continue;
      const key = String(uid);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(o);
    }
    return map;
  }, [orders]);

  const handleToggle = async (id, isActive) => {
    setError('');
    try {
      await apiClient.patch(`/admin/customers/${id}/status`, { isActive });
      setCustomers((prev) => prev.map((c) => (c._id === id ? { ...c, isActive } : c)));
      setStatusMsg('Customer account status updated in MongoDB');
      window.setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update customer status');
    }
  };

  const handleCustomerUpdated = (updatedUser) => {
    if (!updatedUser?._id) return;
    setCustomers((prev) =>
      prev.map((c) => (c._id === updatedUser._id ? { ...c, ...updatedUser } : c))
    );
  };

  const handleCustomerDeleted = (deletedId, msg) => {
    setCustomers((prev) => prev.filter((c) => c._id !== deletedId));
    setStatusMsg(msg || 'Customer deleted');
    window.setTimeout(() => setStatusMsg(''), 3500);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (
        q &&
        !c.name?.toLowerCase().includes(q) &&
        !c.email?.toLowerCase().includes(q) &&
        !c.phone?.toLowerCase().includes(q) &&
        !c._id?.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter === 'active' && !c.isActive) return false;
      if (statusFilter === 'disabled' && c.isActive) return false;
      return true;
    });
  }, [customers, search, statusFilter]);

  const activeCount = customers.filter((c) => c.isActive).length;
  const buyersCount = customers.filter(
    (c) => (ordersByCustomerId.get(String(c._id)) || []).length > 0
  ).length;

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="USER DIRECTORY"
        title="Customers"
        description="Inspect registered customer CRM profiles, account states, addresses, and live order history."
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AdminStatCard
          label="Total Customers"
          value={customers.length}
          hint="Registered customer accounts"
          icon={Users}
          accent
        />
        <AdminStatCard
          label="Active Accounts"
          value={activeCount}
          hint={`${customers.length - activeCount} disabled`}
          icon={UserCheck}
        />
        <AdminStatCard
          label="Ordering Customers"
          value={buyersCount}
          hint="With 1+ placed orders"
          icon={ShoppingBag}
        />
      </div>

      <AdminCard
        title={`Registered Customers (${filtered.length})`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Search name, email, phone or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#F97316] focus:bg-white"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#F97316]"
            >
              <option value="all">All Accounts</option>
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>
        }
      >
        {isLoading ? (
          <div className="h-32 animate-pulse rounded-lg bg-[#F8F9FC]" />
        ) : !filtered.length ? (
          <AdminEmptyState
            icon={Users}
            title="No Customers Found"
            description="No customer accounts match your current search or filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F8F9FC] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spend</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filtered.map((c) => {
                  const cOrders = ordersByCustomerId.get(String(c._id)) || [];
                  const cSpend = cOrders
                    .filter((o) => o.orderStatus !== 'cancelled')
                    .reduce((sum, o) => sum + Number(o.total || 0), 0);
                  return (
                    <tr key={c._id} className="hover:bg-[#F8F9FC]">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomerId(c._id)}
                          className="text-left hover:underline"
                        >
                          <p className="font-semibold text-[#1F2937]">{c.name}</p>
                        </button>
                        <p className="text-[11px] text-slate-500">{c.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{c.phone || '—'}</td>
                      <td className="px-4 py-3 font-semibold text-[#1F2937]">{cOrders.length}</td>
                      <td className="px-4 py-3 font-semibold text-[#1F2937]">
                        {formatCurrency(cSpend)}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <AdminStatusBadge status={c.isActive ? 'active' : 'disabled'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomerId(c._id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-semibold text-[#1F2937] hover:border-[#F97316] hover:text-[#F97316]"
                          >
                            <Eye className="h-3.5 w-3.5" /> Profile
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(c._id, !c.isActive)}
                            className="rounded-lg border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#F97316] hover:text-[#F97316]"
                          >
                            {c.isActive ? 'Disable' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <CustomerProfileDrawer
        customerId={selectedCustomerId}
        onClose={() => setSelectedCustomerId(null)}
        onCustomerUpdated={handleCustomerUpdated}
        onCustomerDeleted={handleCustomerDeleted}
      />
    </div>
  );
}
