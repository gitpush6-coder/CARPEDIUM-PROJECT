import { useState, useEffect, useCallback, useMemo } from 'react';
import { Pencil, Trash2, Plus, Award, ExternalLink } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminEmptyState,
  AdminStatusBadge,
} from '../components/AdminUI.jsx';
import { AdminDetailModal } from '../components/AdminDrawerModal.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import apiClient from '../../../services/apiClient.js';

const INITIAL = { name: '', slug: '', description: '', logo: '', website: '', isActive: true };

export default function AdminBrandsPage() {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [bRes, pRes] = await Promise.all([
        apiClient.get('/admin/brands'),
        apiClient.get('/admin/products'),
      ]);
      setItems(bRes.data?.data?.items || []);
      setProducts(pRes.data?.data?.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load brands');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const productCountByBrand = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const bid = p.brand?._id || p.brand;
      if (bid) map.set(String(bid), (map.get(String(bid)) || 0) + 1);
    }
    return map;
  }, [products]);

  const openCreate = () => {
    setEditingId(null);
    setForm(INITIAL);
    setModalOpen(true);
  };

  const openEdit = (brand) => {
    setEditingId(brand._id);
    setForm({
      name: brand.name || '',
      slug: brand.slug || '',
      description: brand.description || '',
      logo: brand.logo || '',
      website: brand.website || '',
      isActive: brand.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        slug: (form.slug || form.name).trim().toLowerCase().replace(/\s+/g, '-'),
      };
      if (editingId) {
        await apiClient.patch(`/admin/brands/${editingId}`, payload);
        setStatusMsg('Brand updated in MongoDB');
      } else {
        await apiClient.post('/admin/brands', payload);
        setStatusMsg('Brand created in MongoDB');
      }
      window.setTimeout(() => setStatusMsg(''), 3000);
      setModalOpen(false);
      setEditingId(null);
      setForm(INITIAL);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save brand');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (brand) => {
    if (!window.confirm(`Delete brand "${brand.name}"?`)) return;
    try {
      await apiClient.delete(`/admin/brands/${brand._id}`);
      setStatusMsg('Brand deleted');
      window.setTimeout(() => setStatusMsg(''), 3000);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete brand');
    }
  };

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="CATALOG PARTNERS"
        title="Brands"
        description="Manage blank garment and atelier partner brands stored in carpe_diem.brands."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-xs transition-colors hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" />
            <span>Add Brand</span>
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

      <AdminCard title={`Registered Brands (${items.length})`}>
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-xl bg-[#F8F9FC]" />
            ))}
          </div>
        ) : !items.length ? (
          <AdminEmptyState
            icon={Award}
            title="No Brands Configured"
            description="Click Add Brand to add blank garment suppliers or studio partner brands to MongoDB Atlas."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((b) => {
              const linkedCount = productCountByBrand.get(String(b._id)) || 0;
              return (
                <article
                  key={b._id}
                  className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 transition-all hover:border-[#F97316] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8F9FC]">
                        {b.logo ? (
                          <ImageWithFallback
                            src={b.logo}
                            alt={b.name}
                            className="h-full w-full object-contain p-2"
                          />
                        ) : (
                          <span className="text-base font-bold uppercase text-[#F97316]">
                            {String(b.name || 'CD').slice(0, 2)}
                          </span>
                        )}
                      </div>
                      <AdminStatusBadge status={b.isActive ? 'active' : 'disabled'} />
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[#1F2937]">{b.name}</h3>
                    <p className="font-mono text-[11px] text-slate-400">/{b.slug}</p>
                    {b.description && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{b.description}</p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#F97316]">
                        {linkedCount} {linkedCount === 1 ? 'Product' : 'Products'}
                      </span>
                      {b.website && (
                        <a
                          href={b.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#F97316]"
                        >
                          Site <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[#1F2937]"
                        aria-label={`Edit ${b.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${b.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </AdminCard>

      <AdminDetailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Brand' : 'Add Brand'}
        subtitle="Partner details stored in carpe_diem.brands"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Brand Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Slug</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs outline-none focus:border-[#F97316]"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-[#1F2937]">Logo URL</label>
              <input
                value={form.logo}
                onChange={(e) => setForm({ ...form, logo: e.target.value })}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#1F2937]">Website URL</label>
              <input
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
            />
          </div>
          <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-4">
            <label className="inline-flex items-center gap-2 font-medium text-[#1F2937]">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-[#F97316]"
              />
              Active Brand
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[#E5E7EB] px-4 py-2 font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#F97316] px-5 py-2 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {saving ? 'Saving...' : editingId ? 'Update Brand' : 'Create Brand'}
              </button>
            </div>
          </div>
        </form>
      </AdminDetailModal>
    </div>
  );
}
