import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Download, Trash2, Plus, Pencil, X } from 'lucide-react';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import apiClient from '../../../services/apiClient.js';

const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'artwork_review',
  'printing',
  'quality_check',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

const PRODUCTION_STATUSES = [
  'pending',
  'design_review',
  'approved',
  'in_production',
  'quality_check',
  'ready_to_dispatch',
  'dispatched',
  'delivered',
  'cancelled',
];

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'products', label: 'Products' },
  { id: 'categories', label: 'Categories' },
  { id: 'collections', label: 'Collections' },
  { id: 'orders', label: 'Orders' },
  { id: 'designs', label: 'Designs' },
  { id: 'customers', label: 'Customers' },
  { id: 'coupons', label: 'Coupons' },
  { id: 'enquiries', label: 'Enquiries' },
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [orders, setOrders] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Forms
  const INITIAL_CAT_FORM = { name: '', slug: '', subtitle: '', image: '' };
  const [catForm, setCatForm] = useState(INITIAL_CAT_FORM);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const INITIAL_COL_FORM = { name: '', slug: '', description: '', image: '' };
  const [colForm, setColForm] = useState(INITIAL_COL_FORM);
  const [editingCollectionId, setEditingCollectionId] = useState(null);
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
  const [prodForm, setProdForm] = useState(INITIAL_PROD_FORM);
  const [editingProductId, setEditingProductId] = useState(null);
  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '10',
    minOrderValue: '500',
  });

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [s, p, cat, col, o, d, cust, coup, enq] = await Promise.all([
        apiClient.get('/admin/stats'),
        apiClient.get('/admin/products'),
        apiClient.get('/admin/categories'),
        apiClient.get('/admin/collections'),
        apiClient.get('/admin/orders'),
        apiClient.get('/admin/designs'),
        apiClient.get('/admin/customers'),
        apiClient.get('/admin/coupons'),
        apiClient.get('/admin/enquiries'),
      ]);
      setStats(s.data.data);
      setProducts(p.data.data.items || []);
      setCategories(cat.data.data.items || []);
      setCollections(col.data.data.items || []);
      setOrders(o.data.data.items || []);
      setDesigns(d.data.data.items || []);
      setCustomers(cust.data.data.items || []);
      setCoupons(coup.data.data.items || []);
      setEnquiries(enq.data.data.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load admin dashboard data');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...catForm,
        slug: (catForm.slug || catForm.name).trim().toLowerCase().replace(/\s+/g, '-'),
      };
      if (editingCategoryId) {
        await apiClient.patch(`/admin/categories/${editingCategoryId}`, payload);
        notify('Category updated');
      } else {
        await apiClient.post('/admin/categories', payload);
        notify('Category created');
      }
      setEditingCategoryId(null);
      setCatForm(INITIAL_CAT_FORM);
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await apiClient.delete(`/admin/categories/${id}`);
      notify('Category deleted');
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete category');
    }
  };

  const handleSaveCollection = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...colForm,
        slug: (colForm.slug || colForm.name).trim().toLowerCase().replace(/\s+/g, '-'),
      };
      if (editingCollectionId) {
        await apiClient.patch(`/admin/collections/${editingCollectionId}`, payload);
        notify('Collection updated');
      } else {
        await apiClient.post('/admin/collections', payload);
        notify('Collection created');
      }
      setEditingCollectionId(null);
      setColForm(INITIAL_COL_FORM);
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save collection');
    }
  };

  const handleDeleteCollection = async (id) => {
    try {
      await apiClient.delete(`/admin/collections/${id}`);
      notify('Collection deleted');
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete collection');
    }
  };

  const parseCsv = (str) =>
    String(str || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const startEditProduct = (p) => {
    setEditingProductId(p._id);
    setProdForm({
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
  };

  const cancelEditProduct = () => {
    setEditingProductId(null);
    setProdForm(INITIAL_PROD_FORM);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        name: prodForm.name.trim(),
        slug: (prodForm.slug || prodForm.name).trim().toLowerCase().replace(/\s+/g, '-'),
        SKU: prodForm.SKU.trim(),
        category: prodForm.category,
        collectionRef: prodForm.collectionRef || undefined,
        price: Number(prodForm.price),
        compareAtPrice: prodForm.compareAtPrice ? Number(prodForm.compareAtPrice) : null,
        inventory: Number(prodForm.inventory),
        description: prodForm.description.trim(),
        images: parseCsv(prodForm.imagesText),
        sizes: parseCsv(prodForm.sizesText),
        colors: parseCsv(prodForm.colorsText),
        printMethods: parseCsv(prodForm.printMethodsText),
        printPlacements: parseCsv(prodForm.printPlacementsText),
        printSpecs: prodForm.printSpecs.trim(),
        isCustomizable: Boolean(prodForm.isCustomizable),
        isFeatured: Boolean(prodForm.isFeatured),
        isActive: Boolean(prodForm.isActive),
      };

      if (editingProductId) {
        await apiClient.patch(`/admin/products/${editingProductId}`, payload);
        notify('Product updated');
      } else {
        await apiClient.post('/admin/products', payload);
        notify('Product created');
      }
      setEditingProductId(null);
      setProdForm(INITIAL_PROD_FORM);
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save product');
    }
  };

  const handleToggleProductActive = async (product) => {
    try {
      await apiClient.patch(`/admin/products/${product._id}`, {
        isActive: !product.isActive,
      });
      notify(product.isActive ? 'Product archived (unpublished)' : 'Product published');
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update product visibility');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await apiClient.delete(`/admin/products/${id}`);
      notify('Product deleted/archived');
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete product');
    }
  };

  const handleOrderUpdate = async (orderId, updates) => {
    try {
      const res = await apiClient.patch(`/admin/orders/${orderId}/status`, updates);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.data.order : o)));
      notify('Order updated');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update order');
    }
  };

  const handleDesignStatus = async (designId, status) => {
    try {
      const res = await apiClient.patch(`/admin/designs/${designId}/status`, { status });
      setDesigns((prev) =>
        prev.map((d) => (d._id === designId ? { ...d, status: res.data.data.design.status } : d))
      );
      notify('Design review status updated');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update design status');
    }
  };

  const handleToggleCustomer = async (id, isActive) => {
    try {
      await apiClient.patch(`/admin/customers/${id}/status`, { isActive });
      notify('Customer status updated');
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update customer');
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post('/admin/coupons', {
        ...couponForm,
        discountValue: Number(couponForm.discountValue),
        minOrderValue: Number(couponForm.minOrderValue),
      });
      setCouponForm({ code: '', discountType: 'percentage', discountValue: '10', minOrderValue: '500' });
      notify('Coupon created');
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create coupon');
    }
  };

  const handleToggleCoupon = async (coupon) => {
    try {
      await apiClient.patch(`/admin/coupons/${coupon._id}`, { isActive: !coupon.isActive });
      notify(coupon.isActive ? 'Coupon disabled' : 'Coupon enabled');
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update coupon');
    }
  };

  const handleEnquiryStatus = async (id, status) => {
    try {
      await apiClient.patch(`/admin/enquiries/${id}`, { status });
      notify('Enquiry updated');
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update enquiry');
    }
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <header className="border-b border-neutral-200 px-6 py-4">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
              CARPE DIEM ADMIN
            </p>
            <h1 className="text-xl font-semibold">Production &amp; Store Management</h1>
          </div>
          <Link
            to="/"
            className="border border-black px-4 py-2 text-xs font-medium uppercase tracking-wider hover:bg-black hover:text-white"
          >
            View Storefront
          </Link>
        </div>
      </header>

      <nav className="border-b border-neutral-200 bg-neutral-50 px-6">
        <div className="mx-auto flex max-w-[1440px] gap-2 overflow-x-auto py-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 px-3.5 py-2 text-xs font-medium uppercase tracking-wider ${
                activeTab === tab.id
                  ? 'bg-black text-white'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-[1440px] space-y-8 px-6 py-8">
        {error && (
          <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        {statusMsg && (
          <div className="border border-black bg-neutral-50 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-black">
            {statusMsg}
          </div>
        )}

        {activeTab === 'overview' && stats && (
          <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Customers', value: stats.totalCustomers },
              { label: 'Active Products', value: stats.totalProducts },
              { label: 'Total Orders', value: stats.totalOrders },
              { label: 'Uploaded Designs', value: stats.totalDesigns },
              { label: 'Open Enquiries', value: stats.openEnquiries },
              { label: 'Paid Revenue', value: formatCurrency(stats.totalPaidRevenue) },
            ].map((card) => (
              <div key={card.label} className="border border-neutral-200 p-4">
                <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                  {card.label}
                </p>
                <p className="mt-2 text-xl font-semibold text-black">{card.value}</p>
              </div>
            ))}
          </section>
        )}

        {activeTab === 'products' && (
          <section className="space-y-6">
            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 gap-4 border border-neutral-200 p-6 sm:grid-cols-3">
              <div className="flex items-center justify-between sm:col-span-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider">
                  {editingProductId ? 'Edit Product' : 'Add Product'}
                </h2>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={cancelEditProduct}
                    className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-neutral-600 hover:text-black"
                  >
                    <X className="h-3.5 w-3.5" /> Cancel Edit
                  </button>
                )}
              </div>
              <Input id="p-name" label="Name" required value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} />
              <Input id="p-slug" label="Slug (optional)" value={prodForm.slug} onChange={(e) => setProdForm({ ...prodForm, slug: e.target.value })} />
              <Input id="p-sku" label="SKU" required value={prodForm.SKU} onChange={(e) => setProdForm({ ...prodForm, SKU: e.target.value })} />
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]">Category</label>
                <select
                  required
                  value={prodForm.category}
                  onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2.5 text-sm"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]">Collection (optional)</label>
                <select
                  value={prodForm.collectionRef}
                  onChange={(e) => setProdForm({ ...prodForm, collectionRef: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2.5 text-sm"
                >
                  <option value="">None</option>
                  {collections.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <Input id="p-price" label="Price (INR)" type="number" required value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} />
              <Input id="p-compare" label="Compare-At Price (INR, optional)" type="number" value={prodForm.compareAtPrice} onChange={(e) => setProdForm({ ...prodForm, compareAtPrice: e.target.value })} />
              <Input id="p-inv" label="Inventory" type="number" required value={prodForm.inventory} onChange={(e) => setProdForm({ ...prodForm, inventory: e.target.value })} />
              <Input id="p-desc" label="Description" required value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} />
              <div className="sm:col-span-3">
                <Input id="p-images" label="Image URLs (comma-separated)" value={prodForm.imagesText} onChange={(e) => setProdForm({ ...prodForm, imagesText: e.target.value })} />
              </div>
              <Input id="p-sizes" label="Sizes (comma-separated)" value={prodForm.sizesText} onChange={(e) => setProdForm({ ...prodForm, sizesText: e.target.value })} />
              <Input id="p-colors" label="Colors (comma-separated)" value={prodForm.colorsText} onChange={(e) => setProdForm({ ...prodForm, colorsText: e.target.value })} />
              <Input id="p-specs" label="Print Specs" value={prodForm.printSpecs} onChange={(e) => setProdForm({ ...prodForm, printSpecs: e.target.value })} />
              <Input id="p-methods" label="Print Methods (comma-separated)" value={prodForm.printMethodsText} onChange={(e) => setProdForm({ ...prodForm, printMethodsText: e.target.value })} />
              <Input id="p-placements" label="Print Placements (comma-separated)" value={prodForm.printPlacementsText} onChange={(e) => setProdForm({ ...prodForm, printPlacementsText: e.target.value })} />
              <div className="flex flex-wrap items-center gap-6 pt-4">
                <label className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={prodForm.isCustomizable}
                    onChange={(e) => setProdForm({ ...prodForm, isCustomizable: e.target.checked })}
                  />
                  Customizable
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={prodForm.isFeatured}
                    onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={prodForm.isActive}
                    onChange={(e) => setProdForm({ ...prodForm, isActive: e.target.checked })}
                  />
                  Published
                </label>
              </div>
              <div className="sm:col-span-3">
                <Button type="submit" size="md">
                  <Plus className="h-3.5 w-3.5" /> {editingProductId ? 'Update Product' : 'Create Product'}
                </Button>
              </div>
            </form>

            <div className="border border-neutral-200 p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider">Products ({products.length})</h2>
              <div className="mt-4 space-y-2 text-xs">
                {products.map((p) => (
                  <div key={p._id} className="flex flex-wrap items-center justify-between gap-2 border border-neutral-200 p-3">
                    <div>
                      <span className="font-semibold">{p.name}</span> ({p.SKU}) · {formatCurrency(p.price)}
                      {p.compareAtPrice ? ` (was ${formatCurrency(p.compareAtPrice)})` : ''} · Stock: {p.inventory} ·{' '}
                      {p.isCustomizable ? 'Customizable' : 'Standard'} · {p.isFeatured ? 'Featured · ' : ''}
                      {p.isActive ? 'Active' : 'Archived'}
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleProductActive(p)}
                        className="border border-neutral-300 px-2 py-1 text-[10px] font-medium uppercase tracking-wider hover:border-black"
                      >
                        {p.isActive ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        title="Edit product"
                        className="text-neutral-700 hover:text-black"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => handleDeleteProduct(p._id)} title="Delete product" className="text-red-600 hover:underline">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'categories' && (
          <section className="space-y-6">
            <form onSubmit={handleSaveCategory} className="grid grid-cols-1 gap-4 border border-neutral-200 p-6 sm:grid-cols-2">
              <div className="flex items-center justify-between sm:col-span-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider">
                  {editingCategoryId ? 'Edit Category' : 'Add Category'}
                </h2>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(null);
                      setCatForm(INITIAL_CAT_FORM);
                    }}
                    className="inline-flex items-center gap-1 text-xs uppercase text-neutral-600 hover:text-black"
                  >
                    <X className="h-3.5 w-3.5" /> Cancel
                  </button>
                )}
              </div>
              <Input id="c-name" label="Category Name" required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
              <Input id="c-slug" label="Slug (optional)" value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} />
              <Input id="c-sub" label="Subtitle" value={catForm.subtitle} onChange={(e) => setCatForm({ ...catForm, subtitle: e.target.value })} />
              <Input id="c-img" label="Image URL" value={catForm.image} onChange={(e) => setCatForm({ ...catForm, image: e.target.value })} />
              <div className="sm:col-span-2"><Button type="submit" size="md">{editingCategoryId ? 'Update Category' : 'Create Category'}</Button></div>
            </form>
            <div className="space-y-2 border border-neutral-200 p-6 text-xs">
              {categories.map((c) => (
                <div key={c._id} className="flex items-center justify-between border border-neutral-200 p-3">
                  <span><strong>{c.name}</strong> ({c.slug}) {c.subtitle ? `· ${c.subtitle}` : ''}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategoryId(c._id);
                        setCatForm({ name: c.name || '', slug: c.slug || '', subtitle: c.subtitle || '', image: c.image || '' });
                      }}
                      className="text-neutral-700 hover:text-black"
                      title="Edit category"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => handleDeleteCategory(c._id)} className="text-red-600" title="Delete category"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'collections' && (
          <section className="space-y-6">
            <form onSubmit={handleSaveCollection} className="grid grid-cols-1 gap-4 border border-neutral-200 p-6 sm:grid-cols-2">
              <div className="flex items-center justify-between sm:col-span-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider">
                  {editingCollectionId ? 'Edit Collection' : 'Add Collection'}
                </h2>
                {editingCollectionId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCollectionId(null);
                      setColForm(INITIAL_COL_FORM);
                    }}
                    className="inline-flex items-center gap-1 text-xs uppercase text-neutral-600 hover:text-black"
                  >
                    <X className="h-3.5 w-3.5" /> Cancel
                  </button>
                )}
              </div>
              <Input id="col-name" label="Collection Name" required value={colForm.name} onChange={(e) => setColForm({ ...colForm, name: e.target.value })} />
              <Input id="col-slug" label="Slug (optional)" value={colForm.slug} onChange={(e) => setColForm({ ...colForm, slug: e.target.value })} />
              <Input id="col-desc" label="Description" value={colForm.description} onChange={(e) => setColForm({ ...colForm, description: e.target.value })} />
              <Input id="col-img" label="Image URL" value={colForm.image} onChange={(e) => setColForm({ ...colForm, image: e.target.value })} />
              <div className="sm:col-span-2"><Button type="submit" size="md">{editingCollectionId ? 'Update Collection' : 'Create Collection'}</Button></div>
            </form>
            <div className="space-y-2 border border-neutral-200 p-6 text-xs">
              {collections.map((c) => (
                <div key={c._id} className="flex items-center justify-between border border-neutral-200 p-3">
                  <span><strong>{c.name}</strong> ({c.slug}) — {c.description}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCollectionId(c._id);
                        setColForm({ name: c.name || '', slug: c.slug || '', description: c.description || '', image: c.image || '' });
                      }}
                      className="text-neutral-700 hover:text-black"
                      title="Edit collection"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => handleDeleteCollection(c._id)} className="text-red-600" title="Delete collection"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'orders' && (
          <section className="border border-neutral-200 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">Orders &amp; Production Workflow</h2>
            {!orders.length ? (
              <p className="mt-4 text-sm text-neutral-500">No orders recorded in MongoDB yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 uppercase text-neutral-500">
                    <tr>
                      <th className="py-2 pr-4">Order</th>
                      <th className="py-2 pr-4">Customer</th>
                      <th className="py-2 pr-4">Total</th>
                      <th className="py-2 pr-4">Order Status</th>
                      <th className="py-2">Production Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td className="py-3 pr-4 font-medium">{order.orderNumber}</td>
                        <td className="py-3 pr-4">{order.user?.email || 'Customer'}</td>
                        <td className="py-3 pr-4">{formatCurrency(order.total)}</td>
                        <td className="py-3 pr-4">
                          <select
                            value={order.orderStatus}
                            onChange={(e) => handleOrderUpdate(order._id, { orderStatus: e.target.value })}
                            className="border border-neutral-300 px-2 py-1 text-xs uppercase"
                          >
                            {ORDER_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                          </select>
                        </td>
                        <td className="py-3">
                          <select
                            value={order.productionStatus || 'pending'}
                            onChange={(e) => handleOrderUpdate(order._id, { productionStatus: e.target.value })}
                            className="border border-neutral-300 px-2 py-1 text-xs uppercase"
                          >
                            {PRODUCTION_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === 'designs' && (
          <section className="border border-neutral-200 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">Original Customer Designs</h2>
            {!designs.length ? (
              <p className="mt-4 text-sm text-neutral-500">No customer designs uploaded yet.</p>
            ) : (
              <div className="mt-4 space-y-2 text-xs">
                {designs.map((design) => (
                  <div key={design._id} className="flex flex-wrap items-center justify-between gap-3 border border-neutral-200 p-3">
                    <div>
                      <p className="font-medium text-black">{design.originalFilename}</p>
                      <p className="text-neutral-500">
                        {design.mimeType} · {(design.fileSize / 1024).toFixed(1)} KB · Placement: {design.placement} · SHA-256: {design.sha256.slice(0, 12)}...
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={design.status}
                        onChange={(e) => handleDesignStatus(design._id, e.target.value)}
                        className="border border-neutral-300 px-2 py-1 text-xs uppercase"
                      >
                        {['uploaded', 'attached_to_cart', 'ordered', 'approved', 'rejected', 'archived'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <a
                        href={`/api/v1/admin/designs/${design._id}/download`}
                        className="inline-flex items-center gap-1.5 border border-black px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider hover:bg-black hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Original</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'customers' && (
          <section className="border border-neutral-200 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider">Customers ({customers.length})</h2>
            <div className="mt-4 space-y-2 text-xs">
              {customers.map((c) => (
                <div key={c._id} className="flex items-center justify-between border border-neutral-200 p-3">
                  <div>
                    <strong>{c.name}</strong> · {c.email} · {c.isActive ? 'Active' : 'Disabled'}
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => handleToggleCustomer(c._id, !c.isActive)}>
                    {c.isActive ? 'Disable' : 'Activate'}
                  </Button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'coupons' && (
          <section className="space-y-6">
            <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 gap-4 border border-neutral-200 p-6 sm:grid-cols-4">
              <Input id="cp-code" label="Code" required value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} />
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]">Type</label>
                <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} className="w-full border border-neutral-300 px-3 py-2.5 text-sm">
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed</option>
                </select>
              </div>
              <Input id="cp-val" label="Value" type="number" required value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })} />
              <Input id="cp-min" label="Min Order" type="number" value={couponForm.minOrderValue} onChange={(e) => setCouponForm({ ...couponForm, minOrderValue: e.target.value })} />
              <div className="sm:col-span-4"><Button type="submit" size="md">Create Coupon</Button></div>
            </form>
            <div className="space-y-2 border border-neutral-200 p-6 text-xs">
              {coupons.map((c) => (
                <div key={c._id} className="flex items-center justify-between border border-neutral-200 p-3">
                  <span>
                    <strong>{c.code}</strong> · {c.discountType} ({c.discountValue}) · Min: ₹{c.minOrderValue} · Used: {c.usedCount} · {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <Button size="sm" variant="secondary" onClick={() => handleToggleCoupon(c)}>
                    {c.isActive ? 'Disable' : 'Enable'}
                  </Button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'enquiries' && (
          <section className="border border-neutral-200 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider">Contact Enquiries ({enquiries.length})</h2>
            <div className="mt-4 space-y-2 text-xs">
              {enquiries.map((eq) => (
                <div key={eq._id} className="flex flex-wrap items-center justify-between gap-3 border border-neutral-200 p-3">
                  <div>
                    <p className="font-semibold">{eq.subject} — {eq.name} ({eq.email})</p>
                    <p className="mt-1 text-neutral-600">{eq.message}</p>
                  </div>
                  <select
                    value={eq.status}
                    onChange={(e) => handleEnquiryStatus(eq._id, e.target.value)}
                    className="border border-neutral-300 px-2 py-1 text-xs uppercase"
                  >
                    {['new', 'in_progress', 'resolved'].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
