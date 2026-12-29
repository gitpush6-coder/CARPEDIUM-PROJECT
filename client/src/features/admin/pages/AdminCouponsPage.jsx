import { useState, useEffect, useCallback, useMemo } from 'react';
import { Ticket, Plus, Pencil, CheckCircle2, Clock } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminEmptyState,
  AdminStatusBadge,
} from '../components/AdminUI.jsx';
import { AdminSlideDrawer } from '../components/AdminDrawerModal.jsx';
import apiClient from '../../../services/apiClient.js';

const INITIAL = {
  code: '',
  discountType: 'percentage',
  discountValue: '10',
  minOrderValue: '500',
  maxDiscount: '',
  usageLimit: '',
  expiresAt: '',
  isActive: true,
};

function isCouponExpired(c) {
  if (!c?.isActive) return true;
  if (c.expiresAt && new Date(c.expiresAt).getTime() < Date.now()) return true;
  if (c.usageLimit != null && Number(c.usedCount || 0) >= Number(c.usageLimit)) return true;
  return false;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [tab, setTab] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    setIsLoading(true);
    setError('');
    apiClient
      .get('/admin/coupons')
      .then((res) => setCoupons(res.data?.data?.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load coupons'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(INITIAL);
    setDrawerOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({
      code: c.code || '',
      discountType: c.discountType || 'percentage',
      discountValue: c.discountValue != null ? String(c.discountValue) : '10',
      minOrderValue: c.minOrderValue != null ? String(c.minOrderValue) : '0',
      maxDiscount: c.maxDiscount != null ? String(c.maxDiscount) : '',
      usageLimit: c.usageLimit != null ? String(c.usageLimit) : '',
      expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : '',
      isActive: c.isActive !== false,
    });
    setDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderValue: Number(form.minOrderValue || 0),
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        expiresAt: form.expiresAt ? new Date(`${form.expiresAt}T23:59:59`).toISOString() : null,
        isActive: Boolean(form.isActive),
      };
      if (editingId) {
        await apiClient.patch(`/admin/coupons/${editingId}`, payload);
        setStatusMsg('Coupon updated in MongoDB Atlas');
      } else {
        await apiClient.post('/admin/coupons', payload);
        setStatusMsg('Coupon created in MongoDB Atlas');
      }
      window.setTimeout(() => setStatusMsg(''), 3000);
      setDrawerOpen(false);
      setEditingId(null);
      setForm(INITIAL);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (coupon) => {
    try {
      await apiClient.patch(`/admin/coupons/${coupon._id}`, { isActive: !coupon.isActive });
      setStatusMsg(coupon.isActive ? 'Coupon disabled' : 'Coupon enabled');
      window.setTimeout(() => setStatusMsg(''), 3000);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update coupon');
    }
  };

  const stats = useMemo(() => {
    let active = 0;
    let totalUsed = 0;
    for (const c of coupons) {
      if (!isCouponExpired(c)) active += 1;
      totalUsed += Number(c.usedCount || 0);
    }
    return { total: coupons.length, active, expired: coupons.length - active, totalUsed };
  }, [coupons]);

  const visible = useMemo(() => {
    if (tab === 'active') return coupons.filter((c) => !isCouponExpired(c));
    if (tab === 'expired') return coupons.filter((c) => isCouponExpired(c));
    return coupons;
  }, [coupons, tab]);

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="PROMOTIONS"
        title="Coupons & Discounts"
        description="Manage active & expired discount codes persisted in MongoDB Atlas."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-xs transition-colors hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" />
            <span>Add Coupon</span>
          </button>
        }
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
          label="Active Coupons"
          value={stats.active}
          hint={`${stats.total} total promo codes`}
          icon={CheckCircle2}
          accent
        />
        <AdminStatCard
          label="Expired / Disabled"
          value={stats.expired}
          hint="Not redeemable at checkout"
          icon={Clock}
        />
        <AdminStatCard
          label="Total Redemptions"
          value={stats.totalUsed}
          hint="Recorded order applications"
          icon={Ticket}
        />
      </div>

      <AdminCard
        title={`Promo Codes (${visible.length})`}
        action={
          <div className="flex gap-1.5">
            {[
              { id: 'all', label: `All (${stats.total})` },
              { id: 'active', label: `Active (${stats.active})` },
              { id: 'expired', label: `Expired/Off (${stats.expired})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-[#F97316] text-white'
                    : 'border border-[#E5E7EB] bg-white text-[#1F2937] hover:border-[#F97316]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      >
        {isLoading ? (
          <div className="h-28 animate-pulse rounded-lg bg-[#F8F9FC]" />
        ) : !visible.length ? (
          <AdminEmptyState
            icon={Ticket}
            title="No Coupons in This View"
            description="Create or enable a promo code using Add Coupon."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F8F9FC] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Minimum Order</th>
                  <th className="px-4 py-3">Usage</th>
                  <th className="px-4 py-3">Expires</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {visible.map((c) => {
                  const expired = isCouponExpired(c);
                  return (
                    <tr key={c._id} className="hover:bg-[#F8F9FC]">
                      <td className="px-4 py-3 font-mono text-sm font-bold text-[#1F2937]">
                        {c.code}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#F97316]">
                        {c.discountType === 'percentage'
                          ? `${c.discountValue}% OFF`
                          : `₹${c.discountValue} OFF`}
                      </td>
                      <td className="px-4 py-3 text-slate-600">₹{c.minOrderValue || 0}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {c.usedCount || 0}
                        {c.usageLimit ? ` / ${c.usageLimit}` : ' used'}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : 'No expiry'}
                      </td>
                      <td className="px-4 py-3">
                        <AdminStatusBadge status={!expired ? 'active' : 'disabled'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(c)}
                            className="rounded-lg border border-[#E5E7EB] p-1.5 text-slate-600 hover:border-[#F97316] hover:text-[#F97316]"
                            aria-label={`Edit ${c.code}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(c)}
                            className="rounded-lg border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-semibold text-[#1F2937] hover:border-[#F97316] hover:text-[#F97316]"
                          >
                            {c.isActive ? 'Disable' : 'Enable'}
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

      <AdminSlideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow={editingId ? 'UPDATE COUPON' : 'NEW PROMOTION'}
        title={editingId ? `Edit ${form.code}` : 'Add Coupon'}
        footer={
          <>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="coupon-drawer-form"
              disabled={saving}
              className="rounded-lg bg-[#F97316] px-5 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingId ? 'Update Coupon' : 'Create Coupon'}
            </button>
          </>
        }
      >
        <form
          id="coupon-drawer-form"
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5 text-xs"
        >
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Coupon Code *</label>
            <input
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="STUDIO15"
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-sm uppercase outline-none focus:border-[#F97316]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-[#1F2937]">Discount Type</label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs outline-none focus:border-[#F97316]"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (INR)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#1F2937]">Discount Value *</label>
              <input
                type="number"
                required
                min="0"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-[#1F2937]">Min Order (INR)</label>
              <input
                type="number"
                min="0"
                value={form.minOrderValue}
                onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#1F2937]">Max Discount Cap</label>
              <input
                type="number"
                min="0"
                value={form.maxDiscount}
                onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                placeholder="Optional"
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-[#1F2937]">Usage Limit</label>
              <input
                type="number"
                min="1"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                placeholder="Unlimited"
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#1F2937]">Expiration Date</label>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 pt-1 font-medium text-[#1F2937]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-[#F97316]"
            />
            Active &amp; Redeemable
          </label>
        </form>
      </AdminSlideDrawer>
    </div>
  );
}
