import { useState, useEffect, useCallback } from 'react';
import { Save } from 'lucide-react';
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
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/settings')
      .then((res) => {
        const s = res.data.data.settings;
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
        setRazorpayConfigured(Boolean(res.data.data.razorpayConfigured));
      })
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load store settings'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await apiClient.patch('/admin/settings', {
        ...form,
        freeShippingThreshold: Number(form.freeShippingThreshold),
        defaultShippingFee: Number(form.defaultShippingFee),
        taxRatePercent: Number(form.taxRatePercent),
      });
      setStatusMsg('Store settings saved to MongoDB carpe_diem.storesettings');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save settings');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CONFIGURATION"
        title="Store Settings"
        description="Configure brand, shipping, and tax parameters persisted in MongoDB Atlas."
      />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard title="Storefront &amp; Checkout Configuration">
        <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Store Name</label>
            <input required value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Tagline</label>
            <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Support Email</label>
            <input type="email" value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Support Phone</label>
            <input value={form.supportPhone} onChange={(e) => setForm({ ...form, supportPhone: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Free Shipping Threshold (INR)</label>
            <input type="number" value={form.freeShippingThreshold} onChange={(e) => setForm({ ...form, freeShippingThreshold: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Default Shipping Fee (INR)</label>
            <input type="number" value={form.defaultShippingFee} onChange={(e) => setForm({ ...form, defaultShippingFee: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Tax Rate (%)</label>
            <input type="number" value={form.taxRatePercent} onChange={(e) => setForm({ ...form, taxRatePercent: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Razorpay Gateway Status (Read-Only)</label>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              {razorpayConfigured ? 'Configured & Ready' : 'Pending keys in server/.env'}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Custom Print Studio Notice</label>
            <input value={form.customPrintNotice} onChange={(e) => setForm({ ...form, customPrintNotice: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-orange-600">
              <Save className="h-4 w-4" /> Save Store Settings
            </button>
          </div>
        </form>
      </AdminCard>
    </div>
  );
}
