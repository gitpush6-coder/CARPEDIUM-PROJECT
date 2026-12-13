import { useState, useEffect, useCallback } from 'react';
import { Ticket, Plus } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminEmptyState, AdminStatusBadge } from '../components/AdminUI.jsx';
import apiClient from '../../../services/apiClient.js';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '10',
    minOrderValue: '500',
  });
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/coupons')
      .then((res) => setCoupons(res.data.data.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load coupons'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post('/admin/coupons', {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderValue: Number(form.minOrderValue),
      });
      setForm({ code: '', discountType: 'percentage', discountValue: '10', minOrderValue: '500' });
      setStatusMsg('Coupon created in MongoDB');
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create coupon');
    }
  };

  const handleToggle = async (coupon) => {
    try {
      await apiClient.patch(`/admin/coupons/${coupon._id}`, { isActive: !coupon.isActive });
      setStatusMsg(coupon.isActive ? 'Coupon disabled' : 'Coupon enabled');
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update coupon');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="PROMOTIONS"
        title="Coupons &amp; Discounts"
        description="Create and manage checkout discount codes saved in MongoDB Atlas."
      />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard title="Create Coupon">
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <input
            required
            placeholder="Code (e.g. STUDIO15)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase outline-none focus:border-orange-500"
          />
          <select
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (INR)</option>
          </select>
          <input
            type="number"
            required
            placeholder="Discount Value"
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
          <input
            type="number"
            placeholder="Min Order (INR)"
            value={form.minOrderValue}
            onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
          <div className="sm:col-span-4">
            <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-orange-600">
              <Plus className="h-4 w-4" /> Create Coupon
            </button>
          </div>
        </form>
      </AdminCard>

      <AdminCard title={`Coupons (${coupons.length})`}>
        {!coupons.length ? (
          <AdminEmptyState icon={Ticket} title="No Coupons Created" description="Create your first promo code above to save it in MongoDB Atlas." />
        ) : (
          <div className="space-y-3">
            {coupons.map((c) => (
              <div key={c._id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3.5 text-xs">
                <div>
                  <span className="font-mono text-sm font-bold text-slate-900">{c.code}</span>
                  <span className="ml-3 text-slate-600">
                    {c.discountType === 'percentage' ? `${c.discountValue}% off` : `₹${c.discountValue} off`} · Min: ₹{c.minOrderValue} · Used: {c.usedCount}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <AdminStatusBadge status={c.isActive ? 'active' : 'disabled'} />
                  <button
                    type="button"
                    onClick={() => handleToggle(c)}
                    className="rounded-md border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-700 hover:border-orange-500 hover:text-orange-600"
                  >
                    {c.isActive ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}
