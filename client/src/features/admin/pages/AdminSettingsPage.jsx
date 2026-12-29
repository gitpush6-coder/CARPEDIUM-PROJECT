import { useState, useEffect, useCallback } from 'react';
import { Save, Store, Truck, CreditCard, ShieldCheck, Loader2 } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '../components/AdminUI.jsx';
import apiClient from '../../../services/apiClient.js';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    storeName: 'CARPE DIEM',
    tagline: '',
    supportEmail: '',
    supportPhone: '',
    freeShippingThreshold: 2500,
    defaultShippingFee: 99,
    taxRatePercent: 12,
    customPrintNotice: '',
    allowGuestCart: true,
  });
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    setIsLoading(true);
    setError('');
    apiClient
      .get('/admin/settings')
      .then((res) => {
        const s = res.data?.data?.settings;
        if (s) {
          setForm({
            storeName: s.storeName || 'CARPE DIEM',
            tagline: s.tagline || '',
            supportEmail: s.supportEmail || '',
            supportPhone: s.supportPhone || '',
            freeShippingThreshold: s.freeShippingThreshold ?? 2500,
            defaultShippingFee: s.defaultShippingFee ?? 99,
            taxRatePercent: s.taxRatePercent ?? 12,
            customPrintNotice: s.customPrintNotice || '',
            allowGuestCart: s.allowGuestCart !== false,
          });
        }
        setRazorpayConfigured(Boolean(res.data?.data?.razorpayConfigured));
      })
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load store settings'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setSaving(true);
    try {
      await apiClient.patch('/admin/settings', {
        ...form,
        freeShippingThreshold: Number(form.freeShippingThreshold),
        defaultShippingFee: Number(form.defaultShippingFee),
        taxRatePercent: Number(form.taxRatePercent),
      });
      setStatusMsg('Store settings saved to MongoDB carpe_diem.storesettings');
      window.setTimeout(() => setStatusMsg(''), 3500);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="CONFIGURATION"
        title="Store Settings"
        description="Organized store information, shipping & tax configuration, and payment gateway status."
        actions={
          <button
            type="submit"
            disabled={saving || isLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-xs transition-colors hover:bg-orange-600 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Settings</span>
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

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-48 animate-pulse rounded-xl bg-white border border-[#E5E7EB]" />
          <div className="h-48 animate-pulse rounded-xl bg-white border border-[#E5E7EB]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Store Information */}
          <AdminCard
            title="Store Information"
            subtitle="Public identity, support contact details, and studio notices"
            className="lg:col-span-7"
            action={<Store className="h-4 w-4 text-[#F97316]" />}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <label className="mb-1 block font-medium text-[#1F2937]">Store Name *</label>
                <input
                  required
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[#1F2937]">Brand Tagline</label>
                <input
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[#1F2937]">Support Email</label>
                <input
                  type="email"
                  value={form.supportEmail}
                  onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[#1F2937]">Support Phone</label>
                <input
                  value={form.supportPhone}
                  onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-medium text-[#1F2937]">
                  Custom Print Studio Notice
                </label>
                <textarea
                  rows={3}
                  value={form.customPrintNotice}
                  onChange={(e) => setForm({ ...form, customPrintNotice: e.target.value })}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
            </div>
          </AdminCard>

          {/* Shipping & Payment Settings */}
          <div className="space-y-6 lg:col-span-5">
            <AdminCard
              title="Shipping & Checkout Rules"
              subtitle="Threshold, flat fee, and tax rates"
              action={<Truck className="h-4 w-4 text-[#F97316]" />}
            >
              <div className="space-y-4 text-xs">
                <div>
                  <label className="mb-1 block font-medium text-[#1F2937]">
                    Free Shipping Threshold (INR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.freeShippingThreshold}
                    onChange={(e) =>
                      setForm({ ...form, freeShippingThreshold: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-medium text-[#1F2937]">
                      Shipping Fee (INR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.defaultShippingFee}
                      onChange={(e) =>
                        setForm({ ...form, defaultShippingFee: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium text-[#1F2937]">Tax Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={form.taxRatePercent}
                      onChange={(e) => setForm({ ...form, taxRatePercent: e.target.value })}
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] px-3.5 py-2.5 font-medium text-[#1F2937]">
                  <input
                    type="checkbox"
                    checked={form.allowGuestCart}
                    onChange={(e) => setForm({ ...form, allowGuestCart: e.target.checked })}
                    className="accent-[#F97316]"
                  />
                  Allow guest bag persistence prior to sign-in
                </label>
              </div>
            </AdminCard>

            <AdminCard
              title="Payment Gateway Settings"
              subtitle="Server environment integration status"
              action={<CreditCard className="h-4 w-4 text-[#F97316]" />}
            >
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8F9FC] p-3.5">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck
                      className={`h-5 w-5 ${
                        razorpayConfigured ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    />
                    <div>
                      <p className="font-bold text-[#1F2937]">Razorpay Checkout</p>
                      <p className="text-[11px] text-slate-500">
                        Managed securely via environment keys in server/.env
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      razorpayConfigured
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {razorpayConfigured ? 'Active' : 'Pending'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Supported customer checkout modes: Cash on Delivery (COD) &amp; Razorpay Online Payments (UPI, Cards, Netbanking).
                </p>
              </div>
            </AdminCard>
          </div>
        </div>
      )}
    </form>
  );
}
