import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminStatusBadge } from '../components/AdminUI.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

const INITIAL_PROD_FORM = {
  name: '',
  slug: '',
  SKU: '',
  category: '',
  collectionRef: '',
  price: '',
  compareAtPrice: '',
  inventory: '10',
  description: '',
  imagesText: '',
  sizesText: 'S, M, L, XL',
  colorsText: 'Black, White',
  printMethodsText: 'DTG, Screen Print, Embroidery',
  printPlacementsText: 'Front Center, Left Chest, Full Back',
  printSpecs: '300 DPI recommended · Vector PDF or PNG',
  isCustomizable: true,
  isFeatured: false,
  isActive: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [form, setForm] = useState(INITIAL_PROD_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [pRes, cRes, colRes] = await Promise.all([
        apiClient.get('/admin/products'),
        apiClient.get('/admin/categories'),
        apiClient.get('/admin/collections'),
      ]);
      setProducts(pRes.data.data.items || []);
      setCategories(cRes.data.data.items || []);
      setCollections(colRes.data.data.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load products');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const parseCsv = (s) =>
    String(s || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name || '',
      slug: p.slug || '',
      SKU: p.SKU || '',
      category: p.category?._id || p.category || '',
      collectionRef: p.collectionRef?._id || p.collectionRef || '',
      price: p.price != null ? String(p.price) : '',
      compareAtPrice: p.compareAtPrice != null ? String(p.compareAtPrice) : '',
      inventory: p.inventory != null ? String(p.inventory) : '10',
      description: p.description || '',
      imagesText: Array.isArray(p.images) ? p.images.join(', ') : '',
      sizesText: Array.isArray(p.sizes) && p.sizes.length ? p.sizes.join(', ') : 'S, M, L, XL',
      colorsText: Array.isArray(p.colors) && p.colors.length ? p.colors.join(', ') : 'Black, White',
      printMethodsText:
        Array.isArray(p.printMethods) && p.printMethods.length
          ? p.printMethods.join(', ')
          : 'DTG, Screen Print, Embroidery',
      printPlacementsText:
        Array.isArray(p.printPlacements) && p.printPlacements.length
          ? p.printPlacements.join(', ')
          : 'Front Center, Left Chest, Full Back',
      printSpecs: p.printSpecs || '300 DPI recommended · Vector PDF or PNG',
      isCustomizable: p.isCustomizable !== false,
      isFeatured: Boolean(p.isFeatured),
      isActive: p.isActive !== false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        name: form.name.trim(),
        slug: (form.slug || form.name).trim().toLowerCase().replace(/\s+/g, '-'),
        SKU: form.SKU.trim(),
        category: form.category,
        collectionRef: form.collectionRef || undefined,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
        inventory: Number(form.inventory),
        description: form.description.trim(),
        images: parseCsv(form.imagesText),
        sizes: parseCsv(form.sizesText),
        colors: parseCsv(form.colorsText),
        printMethods: parseCsv(form.printMethodsText),
        printPlacements: parseCsv(form.printPlacementsText),
        printSpecs: form.printSpecs.trim(),
        isCustomizable: Boolean(form.isCustomizable),
        isFeatured: Boolean(form.isFeatured),
        isActive: Boolean(form.isActive),
      };
      if (editingId) {
        await apiClient.patch(`/admin/products/${editingId}`, payload);
        notify('Product updated in MongoDB');
      } else {
        await apiClient.post('/admin/products', payload);
        notify('Product created in MongoDB');
      }
      setEditingId(null);
      setForm(INITIAL_PROD_FORM);
      loadData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save product');
    }
  };

  const handleToggleActive = async (p) => {
    try {
      await apiClient.patch(`/admin/products/${p._id}`, { isActive: !p.isActive });
      notify(p.isActive ? 'Product unpublished' : 'Product published');
      loadData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update visibility');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiClient.delete(`/admin/products/${id}`);
      notify('Product deleted/archived');
      loadData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete product');
    }
  };

  const filtered = products.filter(
    (p) =>
      !search.trim() ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.SKU?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CATALOG MANAGEMENT"
        title="Products"
        description="Create, edit, publish, and manage custom print options saved in MongoDB Atlas."
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">
          {statusMsg}
        </div>
      )}

      <AdminCard
        title={editingId ? 'Edit Product' : 'Add New Product'}
        action={
          editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_PROD_FORM);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              <X className="h-3.5 w-3.5" /> Cancel Edit
            </button>
          )
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Product Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Slug (optional)</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">SKU *</label>
            <input
              required
              value={form.SKU}
              onChange={(e) => setForm({ ...form, SKU: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Category *</label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Collection</label>
            <select
              value={form.collectionRef}
              onChange={(e) => setForm({ ...form, collectionRef: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              <option value="">None</option>
              {collections.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Price (INR) *</label>
            <input
              type="number"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Compare-At Price</label>
            <input
              type="number"
              value={form.compareAtPrice}
              onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Inventory *</label>
            <input
              type="number"
              required
              value={form.inventory}
              onChange={(e) => setForm({ ...form, inventory: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Print Specs</label>
            <input
              value={form.printSpecs}
              onChange={(e) => setForm({ ...form, printSpecs: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-medium text-slate-700">Description *</label>
            <input
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Image URLs (comma-separated)
            </label>
            <input
              value={form.imagesText}
              onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Sizes</label>
            <input
              value={form.sizesText}
              onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Colors</label>
            <input
              value={form.colorsText}
              onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Print Methods</label>
            <input
              value={form.printMethodsText}
              onChange={(e) => setForm({ ...form, printMethodsText: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:col-span-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.isCustomizable}
                onChange={(e) => setForm({ ...form, isCustomizable: e.target.checked })}
                className="accent-orange-500"
              />
              Customizable
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="accent-orange-500"
              />
              Featured
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-orange-500"
              />
              Published
            </label>
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-orange-600"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Update Product' : 'Create Product'}</span>
            </button>
          </div>
        </form>
      </AdminCard>

      <AdminCard
        title={`Catalog Products (${filtered.length})`}
        action={
          <div className="relative w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Search name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-orange-500"
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">Product</th>
                <th className="py-2.5 pr-3">SKU</th>
                <th className="py-2.5 pr-3">Category</th>
                <th className="py-2.5 pr-3">Price</th>
                <th className="py-2.5 pr-3">Stock</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                        <ImageWithFallback
                          src={p.images?.[0] || '/images/product-tee-black.svg'}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {p.isCustomizable ? 'Customizable' : 'Standard'}
                          {p.isFeatured ? ' · Featured' : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-3 font-mono text-slate-600">{p.SKU}</td>
                  <td className="py-3 pr-3 text-slate-600">{p.category?.name || '—'}</td>
                  <td className="py-3 pr-3 font-semibold text-slate-900">{formatCurrency(p.price)}</td>
                  <td className="py-3 pr-3 text-slate-700">{p.inventory}</td>
                  <td className="py-3 pr-3">
                    <AdminStatusBadge status={p.isActive ? 'published' : 'archived'} />
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p)}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-orange-500 hover:text-orange-600"
                      >
                        {p.isActive ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p._id)}
                        className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
}
