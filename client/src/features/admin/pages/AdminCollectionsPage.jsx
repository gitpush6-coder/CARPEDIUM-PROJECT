import { useState, useEffect, useCallback } from 'react';
import { Pencil, Trash2, Plus, X } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '../components/AdminUI.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import apiClient from '../../../services/apiClient.js';

const INITIAL = { name: '', slug: '', description: '', image: '' };

export default function AdminCollectionsPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(INITIAL);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/collections')
      .then((res) => setItems(res.data.data.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load collections'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        slug: (form.slug || form.name).trim().toLowerCase().replace(/\s+/g, '-'),
      };
      if (editingId) {
        await apiClient.patch(`/admin/collections/${editingId}`, payload);
        setStatusMsg('Collection updated');
      } else {
        await apiClient.post('/admin/collections', payload);
        setStatusMsg('Collection created');
      }
      setEditingId(null);
      setForm(INITIAL);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save collection');
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await apiClient.delete(`/admin/collections/${id}`);
      setStatusMsg('Collection deleted');
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete collection');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CURATED DROPS"
        title="Collections"
        description="Manage curated product collections displayed across Home & Collections pages."
      />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard
        title={editingId ? 'Edit Collection' : 'Add Collection'}
        action={
          editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL);
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-600"
            >
              <X className="h-3.5 w-3.5" /> Cancel
            </button>
          )
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            required
            placeholder="Collection Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
          <input
            placeholder="Slug (optional)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
          <input
            placeholder="Image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-orange-600"
            >
              <Plus className="h-4 w-4" /> {editingId ? 'Update Collection' : 'Create Collection'}
            </button>
          </div>
        </form>
      </AdminCard>

      <AdminCard title={`All Collections (${items.length})`}>
        <div className="space-y-3">
          {items.map((c) => (
            <div key={c._id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <ImageWithFallback src={c.image || '/images/product-tee-black.svg'} alt={c.name} className="h-full w-full object-cover" />
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-slate-900">{c.name} ({c.slug})</p>
                  <p className="text-slate-500">{c.description || '—'}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(c._id);
                    setForm({ name: c.name || '', slug: c.slug || '', description: c.description || '', image: c.image || '' });
                  }}
                  className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleDelete(c._id)} className="rounded p-1.5 text-red-600 hover:bg-red-50">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}
