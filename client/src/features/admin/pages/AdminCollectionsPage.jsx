import { useState, useEffect, useCallback } from 'react';
import { Pencil, Trash2, Plus, Layers, Video } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminEmptyState,
  AdminStatusBadge,
} from '../components/AdminUI.jsx';
import { AdminSlideDrawer } from '../components/AdminDrawerModal.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import apiClient from '../../../services/apiClient.js';

const COLLECTION_VIDEO_MAP = {
  'studio-basics': '/videos/studio-basics.mp4',
  'streetwear-drop': '/videos/streetwear-drop.mp4',
  'teams-events': '/videos/teams-events.mp4',
};

const INITIAL = { name: '', slug: '', description: '', image: '', sortOrder: '0', isActive: true };

export default function AdminCollectionsPage() {
  const [items, setItems] = useState([]);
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
      .get('/admin/collections')
      .then((res) => setItems(res.data?.data?.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load collections'))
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

  const openEdit = (col) => {
    setEditingId(col._id);
    setForm({
      name: col.name || '',
      slug: col.slug || '',
      description: col.description || '',
      image: col.image || '',
      sortOrder: col.sortOrder != null ? String(col.sortOrder) : '0',
      isActive: col.isActive !== false,
    });
    setDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        slug: (form.slug || form.name).trim().toLowerCase().replace(/\s+/g, '-'),
        description: form.description.trim(),
        image: form.image.trim(),
        sortOrder: Number(form.sortOrder || 0),
        isActive: Boolean(form.isActive),
      };
      if (editingId) {
        await apiClient.patch(`/admin/collections/${editingId}`, payload);
        setStatusMsg('Collection updated in MongoDB');
      } else {
        await apiClient.post('/admin/collections', payload);
        setStatusMsg('Collection created in MongoDB');
      }
      window.setTimeout(() => setStatusMsg(''), 3000);
      setDrawerOpen(false);
      setEditingId(null);
      setForm(INITIAL);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save collection');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (col) => {
    if (!window.confirm(`Delete collection "${col.name}"?`)) return;
    setError('');
    try {
      await apiClient.delete(`/admin/collections/${col._id}`);
      setStatusMsg('Collection deleted');
      window.setTimeout(() => setStatusMsg(''), 3000);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete collection');
    }
  };

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="CURATED DROPS"
        title="Collections"
        description="Manage curated storefront editions, cover media, descriptions, and product counts."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-xs transition-colors hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" />
            <span>Add Collection</span>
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

      <AdminCard title={`All Collections (${items.length})`}>
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-[#F8F9FC]" />
            ))}
          </div>
        ) : !items.length ? (
          <AdminEmptyState
            icon={Layers}
            title="No Collections Found"
            description="Create a collection to group studio drops on the storefront."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {items.map((c) => {
              const videoSrc = COLLECTION_VIDEO_MAP[String(c.slug || '').toLowerCase()];
              return (
                <article
                  key={c._id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-all hover:border-[#F97316] hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E5E7EB] bg-neutral-900">
                    {videoSrc ? (
                      <video
                        src={videoSrc}
                        poster={c.image}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <ImageWithFallback
                        src={c.image || '/images/product-tee-black.svg'}
                        alt={c.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    )}
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <AdminStatusBadge status={c.isActive !== false ? 'active' : 'inactive'} />
                      {videoSrc && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#080D1B]/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                          <Video className="h-3 w-3 text-[#F97316]" /> Video
                        </span>
                      )}
                    </div>
                    {typeof c.productCount === 'number' && (
                      <span className="absolute bottom-3 right-3 rounded-full bg-[#F97316] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                        {c.productCount} {c.productCount === 1 ? 'Product' : 'Products'}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 text-xs">
                    <div>
                      <h3 className="text-base font-bold text-[#1F2937]">{c.name}</h3>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">/{c.slug}</p>
                      <p className="mt-2 leading-relaxed text-slate-600">
                        {c.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#E5E7EB] pt-3">
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-[11px] font-semibold text-[#1F2937] hover:border-[#F97316] hover:text-[#F97316]"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        aria-label={`Delete ${c.name}`}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </AdminCard>

      <AdminSlideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow={editingId ? 'UPDATE EDITION' : 'NEW COLLECTION'}
        title={editingId ? 'Edit Collection' : 'Add Collection'}
        footer={
          <>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="collection-drawer-form"
              disabled={saving}
              className="rounded-lg bg-[#F97316] px-5 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingId ? 'Update Collection' : 'Create Collection'}
            </button>
          </>
        }
      >
        <form
          id="collection-drawer-form"
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5 text-xs"
        >
          {form.image && (
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-slate-900">
              <ImageWithFallback src={form.image} alt={form.name || 'Cover'} className="h-full w-full object-cover" />
            </div>
          )}
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Collection Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Studio Basics"
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Slug</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="studio-basics"
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs outline-none focus:border-[#F97316]"
            />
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
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Cover / Poster Image URL</label>
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="/images/studio-basics-poster.svg"
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-[#1F2937]">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
              />
            </div>
            <div className="flex items-end pb-1.5">
              <label className="inline-flex items-center gap-2 font-medium text-[#1F2937]">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#F97316]"
                />
                Active Collection
              </label>
            </div>
          </div>
        </form>
      </AdminSlideDrawer>
    </div>
  );
}
