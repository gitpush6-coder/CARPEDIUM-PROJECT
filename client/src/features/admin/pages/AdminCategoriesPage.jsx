import { useState, useEffect, useCallback } from 'react';
import { Pencil, Trash2, Plus, FolderTree, Search } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminEmptyState,
  AdminStatusBadge,
} from '../components/AdminUI.jsx';
import { AdminSlideDrawer } from '../components/AdminDrawerModal.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import apiClient from '../../../services/apiClient.js';

const INITIAL = { name: '', slug: '', subtitle: '', image: '', sortOrder: '0', isActive: true };

export default function AdminCategoriesPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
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
      .get('/admin/categories')
      .then((res) => setItems(res.data?.data?.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load categories'))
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

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name || '',
      slug: cat.slug || '',
      subtitle: cat.subtitle || '',
      image: cat.image || '',
      sortOrder: cat.sortOrder != null ? String(cat.sortOrder) : '0',
      isActive: cat.isActive !== false,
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
        subtitle: form.subtitle.trim(),
        image: form.image.trim(),
        sortOrder: Number(form.sortOrder || 0),
        isActive: Boolean(form.isActive),
      };
      if (editingId) {
        await apiClient.patch(`/admin/categories/${editingId}`, payload);
        setStatusMsg('Category updated in MongoDB');
      } else {
        await apiClient.post('/admin/categories', payload);
        setStatusMsg('Category created in MongoDB');
      }
      window.setTimeout(() => setStatusMsg(''), 3000);
      setDrawerOpen(false);
      setEditingId(null);
      setForm(INITIAL);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setError('');
    try {
      await apiClient.delete(`/admin/categories/${cat._id}`);
      setStatusMsg('Category deleted');
      window.setTimeout(() => setStatusMsg(''), 3000);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete category');
    }
  };

  const visible = items.filter(
    (c) =>
      !search.trim() ||
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.slug?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="CATALOG STRUCTURE"
        title="Categories"
        description="Visual taxonomy cards synchronized directly with MongoDB Atlas."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-xs transition-colors hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" />
            <span>Add Category</span>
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

      <AdminCard
        title={`Storefront Categories (${visible.length})`}
        action={
          <div className="relative w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter categories..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#F97316] focus:bg-white"
            />
          </div>
        }
      >
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-60 animate-pulse rounded-xl bg-[#F8F9FC]" />
            ))}
          </div>
        ) : !visible.length ? (
          <AdminEmptyState
            icon={FolderTree}
            title="No Categories Found"
            description="Create a catalog category using the Add Category button above."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((c) => (
              <article
                key={c._id}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-all hover:border-[#F97316] hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E5E7EB] bg-[#F8F9FC]">
                  <ImageWithFallback
                    src={c.image || '/images/cat-tees.svg'}
                    alt={c.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <div className="absolute left-2.5 top-2.5">
                    <AdminStatusBadge status={c.isActive !== false ? 'active' : 'inactive'} />
                  </div>
                  {typeof c.productCount === 'number' && (
                    <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#080D1B]/85 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      {c.productCount} {c.productCount === 1 ? 'Product' : 'Products'}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 text-xs">
                  <div>
                    <h3 className="text-sm font-bold text-[#1F2937]">{c.name}</h3>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">/{c.slug}</p>
                    {c.subtitle && <p className="mt-1.5 text-slate-600">{c.subtitle}</p>}
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-[#E5E7EB] pt-3">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-semibold text-[#1F2937] hover:border-[#F97316] hover:text-[#F97316]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      aria-label={`Delete ${c.name}`}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </AdminCard>

      <AdminSlideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow={editingId ? 'UPDATE TAXONOMY' : 'NEW CATEGORY'}
        title={editingId ? 'Edit Category' : 'Add Category'}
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
              form="category-drawer-form"
              disabled={saving}
              className="rounded-lg bg-[#F97316] px-5 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
            </button>
          </>
        }
      >
        <form id="category-drawer-form" onSubmit={handleSave} className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5 text-xs">
          {form.image && (
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-slate-100">
              <ImageWithFallback src={form.image} alt={form.name || 'Preview'} className="h-full w-full object-cover" />
            </div>
          )}
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Category Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Custom Tees"
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Slug</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="custom-tees"
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs outline-none focus:border-[#F97316]"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Subtitle</label>
            <input
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="240 GSM & 280 GSM Combed Cotton"
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#1F2937]">Cover Image URL</label>
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="/images/custom-tee.webp"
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
                Active Category
              </label>
            </div>
          </div>
        </form>
      </AdminSlideDrawer>
    </div>
  );
}
