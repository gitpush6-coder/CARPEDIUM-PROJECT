import { useState, useEffect, useCallback } from 'react';
import { Users, Search } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminEmptyState, AdminStatusBadge } from '../components/AdminUI.jsx';
import apiClient from '../../../services/apiClient.js';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/customers')
      .then((res) => setCustomers(res.data.data.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load customers'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (id, isActive) => {
    setError('');
    try {
      await apiClient.patch(`/admin/customers/${id}/status`, { isActive });
      setStatusMsg('Customer status updated');
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update customer status');
    }
  };

  const filtered = customers.filter(
    (c) =>
      !search.trim() ||
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="USER DIRECTORY"
        title="Customers"
        description="Manage registered customer accounts stored in carpe_diem.users."
      />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard
        title={`Registered Customers (${filtered.length})`}
        action={
          <div className="relative w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-orange-500"
            />
          </div>
        }
      >
        {!filtered.length ? (
          <AdminEmptyState icon={Users} title="No Customers Found" description="Customer accounts registered on the storefront appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">Name</th>
                  <th className="py-2.5 pr-3">Email</th>
                  <th className="py-2.5 pr-3">Phone</th>
                  <th className="py-2.5 pr-3">Joined</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-semibold text-slate-900">{c.name}</td>
                    <td className="py-3 pr-3 text-slate-600">{c.email}</td>
                    <td className="py-3 pr-3 text-slate-500">{c.phone || '—'}</td>
                    <td className="py-3 pr-3 text-slate-500">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}</td>
                    <td className="py-3 pr-3">
                      <AdminStatusBadge status={c.isActive ? 'active' : 'disabled'} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggle(c._id, !c.isActive)}
                        className="rounded-md border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-700 hover:border-orange-500 hover:text-orange-600"
                      >
                        {c.isActive ? 'Disable' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
