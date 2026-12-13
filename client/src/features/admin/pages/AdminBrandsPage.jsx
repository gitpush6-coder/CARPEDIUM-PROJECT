import { useState, useEffect, useCallback } from 'react';
import { Pencil, Trash2, Plus, Award, X } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminEmptyState, AdminStatusBadge } from '../components/AdminUI.jsx';
import apiClient from '../../../services/apiClient.js';

const INITIAL = { name: '', slug: '', description: '', logo: '', website: '', isActive: true };

export default function AdminBrandsPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(INITIAL);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/brands')
      .then((res) => setItems(res.data.data.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load brands'));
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
        await apiClient.patch(`/admin/brands/${editingId}`, payload);
        setStatusMsg('Brand updated in MongoDB');
      } else {
        await apiClient.post('/admin/brands', payload);
        setStatusMsg('Brand created in MongoDB');
      }
      setEditingId(null);
      setForm(INITIAL);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save brand');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiClient.delete(`/admin/brands/${id}`);
      setStatusMsg('Brand deleted');
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete brand');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CATALOG PARTNERS"
        title="Brands"
        description="Manage blank garment & atelier partner brands stored in carpe_diem.brands."
      />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard
        title={editingId ? 'Edit Brand' : 'Add Brand'}
        action={
          editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(INITIAL); }} className="inline-flex items-center gap-1 text-xs text-slate-600">
              <X className="h-3.5 w-3.5" /> Cancel
            </button>
          )
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input required placeholder="Brand Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          <input placeholder="Slug (optional)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          <input placeholder="Logo URL" value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          <input placeholder="Website URL" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500 sm:col-span-2" />
          <div className="sm:col-span-2">
            <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-orange-600">
              <Plus className="h-4 w-4" /> {editingId ? 'Update Brand' : 'Create Brand'}
            </button>
          </div>
        </form>
      </AdminCard>

      <AdminCard title={`Brands (${items.length})`}>
        {!items.length ? (
          <AdminEmptyState icon={Award} title="No Brands Configured" description="Add garment or print partner brands above to store them in MongoDB Atlas." />
        ) : (
          <div className="space-y-3">
            {items.map((b) => (
              <div key={b._id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{b.name} ({b.slug})</p>
                  <p className="text-slate-500">{b.description || b.website || '—'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <AdminStatusBadge status={b.isActive ? 'active' : 'inactive'} />
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(b._id);
                      setForm({ name: b.name || '', slug: b.slug || '', description: b.description || '', logo: b.logo || '', website: b.website || '', isActive: b.isActive !== false });
                    }}
                    className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => handleDelete(b._id)} className="rounded p-1.5 text-red-600 hover:bg-red-50">
                    <Trash2 className="h-3.5 w-3.5" />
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
