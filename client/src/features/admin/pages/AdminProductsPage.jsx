import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Package,
  CheckCircle2,
  FileEdit,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { AdminStatCard, AdminStatusBadge, AdminEmptyState } from '../components/AdminUI.jsx';
import ProductEditorDrawer from '../components/ProductEditorDrawer.jsx';
import ProductPreviewModal from '../components/ProductPreviewModal.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

const PAGE_SIZE = 10;

function StockIndicator({ inventory }) {
  const qty = Number(inventory ?? 0);
  if (qty <= 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-red-700">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        0 · Out of stock
      </span>
    );
  }
  if (qty <= 10) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        {qty} · Low stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      {qty} in stock
    </span>
  );
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [brands, setBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Filters, sorting, pagination
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  // Drawer & Preview modals
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [previewProduct, setPreviewProduct] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [pRes, cRes, colRes, bRes] = await Promise.all([
        apiClient.get('/admin/products'),
        apiClient.get('/admin/categories'),
        apiClient.get('/admin/collections'),
        apiClient.get('/admin/brands'),
      ]);
      setProducts(pRes.data?.data?.items || []);
      setCategories(cRes.data?.data?.items || []);
      setCollections(colRes.data?.data?.items || []);
      setBrands(bRes.data?.data?.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load catalog products');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const notify = (msg) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 3200);
  };

  // Live statistics computed strictly from MongoDB product records
  const stats = useMemo(() => {
    let published = 0;
    let draft = 0;
    let lowStock = 0;
    let outOfStock = 0;
    for (const p of products) {
      if (p.isActive) published += 1;
      else draft += 1;
      const qty = Number(p.inventory ?? 0);
      if (qty <= 0) outOfStock += 1;
      else if (qty <= 10) lowStock += 1;
    }
    return {
      total: products.length,
      published,
      draft,
      lowStock: lowStock + outOfStock,
      outOfStock,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matched = products.filter((p) => {
      if (
        q &&
        !p.name?.toLowerCase().includes(q) &&
        !p.SKU?.toLowerCase().includes(q) &&
        !p.slug?.toLowerCase().includes(q)
      ) {
        return false;
      }
      const pCatId = String(p.category?._id || p.category || '');
      if (categoryFilter !== 'all' && pCatId !== categoryFilter) return false;

      const pColId = String(p.collectionRef?._id || p.collectionRef || '');
      if (collectionFilter !== 'all' && pColId !== collectionFilter) return false;

      if (statusFilter === 'published' && !p.isActive) return false;
      if (statusFilter === 'draft' && p.isActive) return false;

      return true;
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      if (sortBy === 'price-asc') return Number(a.price || 0) - Number(b.price || 0);
      if (sortBy === 'price-desc') return Number(b.price || 0) - Number(a.price || 0);
      if (sortBy === 'stock-asc') return Number(a.inventory || 0) - Number(b.inventory || 0);
      if (sortBy === 'stock-desc') return Number(b.inventory || 0) - Number(a.inventory || 0);
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
    return sorted;
  }, [products, search, categoryFilter, collectionFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, collectionFilter, statusFilter, sortBy]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== 'all' ||
    collectionFilter !== 'all' ||
    statusFilter !== 'all' ||
    sortBy !== 'newest';

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setCollectionFilter('all');
    setStatusFilter('all');
    setSortBy('newest');
    setPage(1);
  };

  const openCreateDrawer = () => {
    setEditingProduct(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (product) => {
    setEditingProduct(product);
    setDrawerOpen(true);
  };

  const handleSaveProduct = async (payload) => {
    if (editingProduct?._id) {
      await apiClient.patch(`/admin/products/${editingProduct._id}`, payload);
      notify(payload.isActive ? 'Product updated and published' : 'Product saved as draft');
    } else {
      await apiClient.post('/admin/products', payload);
      notify(payload.isActive ? 'Product created and published' : 'Product saved as draft');
    }
    setDrawerOpen(false);
    setEditingProduct(null);
    await loadData();
  };

  const handleToggleActive = async (product) => {
    setError('');
    try {
      await apiClient.patch(`/admin/products/${product._id}`, { isActive: !product.isActive });
      notify(product.isActive ? 'Moved product to Draft' : 'Published product to Storefront');
      loadData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update publication status');
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" (${product.SKU})?`)) return;
    setError('');
    try {
      const res = await apiClient.delete(`/admin/products/${product._id}`);
      notify(res.data?.message || 'Product deleted');
      loadData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete product');
    }
  };

  const rangeStart = filteredProducts.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredProducts.length);

  return (
    <div className="space-y-6 text-[#1F2937]">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F97316]">
            CATALOG MANAGEMENT
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1F2937]">Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your products, pricing, inventory and catalog.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDrawer}
          className="inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-xs transition-all hover:bg-orange-600 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadData}
            className="rounded-md border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
          >
            Retry
          </button>
        </div>
      )}
      {statusMsg && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">
          {statusMsg}
        </div>
      )}

      {/* 2. Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Total Products"
          value={stats.total}
          hint="Saved in MongoDB catalog"
          icon={Package}
        />
        <AdminStatCard
          label="Published Products"
          value={stats.published}
          hint="Live on storefront"
          icon={CheckCircle2}
          accent
        />
        <AdminStatCard
          label="Draft Products"
          value={stats.draft}
          hint="Hidden / unpublished"
          icon={FileEdit}
        />
        <AdminStatCard
          label="Low Stock Products"
          value={stats.lowStock}
          hint={`${stats.outOfStock} out of stock`}
          icon={AlertTriangle}
        />
      </div>

      {/* 3. Filter & Search Toolbar + 4. Product Table */}
      <section className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs">
        <div className="space-y-3 border-b border-[#E5E7EB] p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by product name or SKU..."
                aria-label="Search products by name or SKU"
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] py-2 pl-9 pr-3 text-xs text-[#1F2937] outline-none transition-colors focus:border-[#F97316] focus:bg-white"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={collectionFilter}
                onChange={(e) => setCollectionFilter(e.target.value)}
                aria-label="Filter by collection"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
              >
                <option value="all">All Collections</option>
                {collections.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="stock-asc">Stock: Low to High</option>
                <option value="stock-desc">Stock: High to Low</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Showing <strong className="text-[#1F2937]">{rangeStart}–{rangeEnd}</strong> of{' '}
              <strong className="text-[#1F2937]">{filteredProducts.length}</strong> products
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Table Body */}
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-14 animate-pulse rounded-lg border border-[#E5E7EB] bg-[#F8F9FC]"
              />
            ))}
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="p-6">
            <AdminEmptyState
              icon={Package}
              title="No matching products"
              description="Adjust your search term or filter criteria, or add a new product to the catalog."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F8F9FC] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Inventory</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {paginatedProducts.map((p) => (
                  <tr key={p._id} className="transition-colors hover:bg-[#F8F9FC]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-slate-100">
                          <ImageWithFallback
                            src={p.images?.[0] || '/images/product-tee-black.svg'}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#1F2937]">{p.name}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                            <span className="font-mono">{p.SKU}</span>
                            {p.isCustomizable && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[10px] font-medium text-slate-600">
                                Customizable
                              </span>
                            )}
                            {p.isFeatured && (
                              <span className="rounded bg-orange-50 px-1.5 py-0.2 text-[10px] font-medium text-[#F97316]">
                                Featured
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#1F2937]">{p.category?.name || '—'}</p>
                      {p.collectionRef?.name && (
                        <p className="mt-0.5 text-[11px] font-medium text-[#F97316]">
                          {p.collectionRef.name}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#1F2937]">{formatCurrency(p.price)}</p>
                      {p.compareAtPrice > p.price && (
                        <p className="text-[11px] text-slate-400 line-through">
                          {formatCurrency(p.compareAtPrice)}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <StockIndicator inventory={p.inventory} />
                    </td>

                    <td className="px-4 py-3.5">
                      <AdminStatusBadge status={p.isActive ? 'published' : 'draft'} />
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewProduct(p)}
                          title="View product"
                          aria-label={`View ${p.name}`}
                          className="rounded-lg border border-[#E5E7EB] p-1.5 text-slate-600 transition-colors hover:border-[#F97316] hover:text-[#F97316]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditDrawer(p)}
                          title="Edit product"
                          aria-label={`Edit ${p.name}`}
                          className="rounded-lg border border-[#E5E7EB] p-1.5 text-slate-600 transition-colors hover:border-[#F97316] hover:text-[#F97316]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(p)}
                          className="rounded-lg border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-semibold text-[#1F2937] transition-colors hover:border-[#F97316] hover:text-[#F97316]"
                        >
                          {p.isActive ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          title="Delete product"
                          aria-label={`Delete ${p.name}`}
                          className="rounded-lg border border-transparent p-1.5 text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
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
        )}

        {/* Pagination Footer */}
        {!isLoading && filteredProducts.length > PAGE_SIZE && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-white px-5 py-3.5 text-xs">
            <span className="text-slate-500">
              Page <strong className="text-[#1F2937]">{safePage}</strong> of{' '}
              <strong className="text-[#1F2937]">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 font-medium text-[#1F2937] hover:border-[#F97316] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setPage(pageNum)}
                  className={`h-7 min-w-7 rounded-lg border px-2 font-semibold transition-colors ${
                    pageNum === safePage
                      ? 'border-[#F97316] bg-[#F97316] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#1F2937] hover:border-[#F97316]'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 font-medium text-[#1F2937] hover:border-[#F97316] disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 5. Add / Edit Slide-Over Drawer */}
      <ProductEditorDrawer
        isOpen={drawerOpen}
        editingProduct={editingProduct}
        categories={categories}
        collections={collections}
        brands={brands}
        onClose={() => {
          setDrawerOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={handleSaveProduct}
      />

      {/* Quick View Modal */}
      <ProductPreviewModal
        product={previewProduct}
        onClose={() => setPreviewProduct(null)}
        onEdit={openEditDrawer}
      />
    </div>
  );
}
