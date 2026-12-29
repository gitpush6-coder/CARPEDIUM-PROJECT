import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Boxes,
  Save,
  Search,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminEmptyState,
} from '../components/AdminUI.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import apiClient from '../../../services/apiClient.js';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [stockDrafts, setStockDrafts] = useState({});
  const [filterMode, setFilterMode] = useState('all');
  const [search, setSearch] = useState('');
  const [savingId, setSavingId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    setIsLoading(true);
    setError('');
    apiClient
      .get('/admin/products')
      .then((res) => {
        const list = res.data?.data?.items || [];
        setProducts(list);
        const drafts = {};
        list.forEach((p) => {
          drafts[p._id] = String(p.inventory ?? 0);
        });
        setStockDrafts(drafts);
      })
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load inventory'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveStock = async (productId, overrideQty) => {
    setError('');
    const nextVal = Math.max(0, Number(overrideQty ?? stockDrafts[productId] ?? 0));
    setSavingId(productId);
    try {
      await apiClient.patch(`/admin/products/${productId}`, { inventory: nextVal });
      setStockDrafts((prev) => ({ ...prev, [productId]: String(nextVal) }));
      setProducts((prev) =>
        prev.map((p) => (p._id === productId ? { ...p, inventory: nextVal } : p))
      );
      setStatusMsg('Stock updated in MongoDB Atlas');
      window.setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update stock');
    } finally {
      setSavingId('');
    }
  };

  const overview = useMemo(() => {
    let totalUnits = 0;
    let lowStock = 0;
    let outOfStock = 0;
    for (const p of products) {
      const qty = Number(p.inventory ?? 0);
      totalUnits += qty;
      if (qty === 0) outOfStock += 1;
      else if (qty <= 10) lowStock += 1;
    }
    return { totalSkus: products.length, totalUnits, lowStock, outOfStock };
  }, [products]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name?.toLowerCase().includes(q) && !p.SKU?.toLowerCase().includes(q)) {
        return false;
      }
      const qty = Number(p.inventory ?? 0);
      if (filterMode === 'low') return qty > 0 && qty <= 10;
      if (filterMode === 'out') return qty === 0;
      if (filterMode === 'in') return qty > 10;
      return true;
    });
  }, [products, search, filterMode]);

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="STOCK CONTROL"
        title="Inventory Management"
        description="Monitor live stock overview, resolve low-stock alerts, and update unit counts in MongoDB."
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

      {/* Stock Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Total SKUs"
          value={overview.totalSkus}
          hint="Active & archived products"
          icon={Boxes}
        />
        <AdminStatCard
          label="Total Stock Units"
          value={overview.totalUnits}
          hint="Across full warehouse catalog"
          icon={CheckCircle2}
          accent
        />
        <AdminStatCard
          label="Low Stock Alerts"
          value={overview.lowStock}
          hint="1–10 units remaining"
          icon={AlertTriangle}
        />
        <AdminStatCard
          label="Out of Stock"
          value={overview.outOfStock}
          hint="0 units available"
          icon={XCircle}
        />
      </div>

      {/* Filters & Inventory Ledger */}
      <AdminCard
        title={`Stock Ledger (${visible.length})`}
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU or name..."
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#F97316] focus:bg-white"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: `All (${overview.totalSkus})` },
                { id: 'low', label: `Low (${overview.lowStock})` },
                { id: 'out', label: `Out (${overview.outOfStock})` },
                { id: 'in', label: 'Healthy (>10)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterMode(f.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    filterMode === f.id
                      ? 'bg-[#F97316] text-white'
                      : 'border border-[#E5E7EB] bg-white text-[#1F2937] hover:border-[#F97316]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        }
      >
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-12 animate-pulse rounded-lg bg-[#F8F9FC]" />
            ))}
          </div>
        ) : !visible.length ? (
          <AdminEmptyState
            icon={Boxes}
            title="No Matching Inventory"
            description="No products match this stock filter or search query."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F8F9FC] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Stock Health</th>
                  <th className="px-4 py-3">Quick Adjust & Quantity</th>
                  <th className="px-4 py-3 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {visible.map((p) => {
                  const qty = Number(p.inventory ?? 0);
                  const draftQty = Number(stockDrafts[p._id] ?? qty);
                  const isDirty = draftQty !== qty;
                  const statePill =
                    qty === 0
                      ? { label: 'Out of stock', cls: 'border-red-200 bg-red-50 text-red-700' }
                      : qty <= 10
                        ? { label: 'Low stock', cls: 'border-amber-200 bg-amber-50 text-amber-800' }
                        : { label: 'Healthy', cls: 'border-emerald-200 bg-emerald-50 text-emerald-700' };

                  return (
                    <tr key={p._id} className="hover:bg-[#F8F9FC]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-slate-100">
                            <ImageWithFallback
                              src={p.images?.[0] || '/images/product-tee-black.svg'}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="font-semibold text-[#1F2937]">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600">{p.SKU}</td>
                      <td className="px-4 py-3 text-slate-600">{p.category?.name || '—'}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statePill.cls}`}
                        >
                          {statePill.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setStockDrafts((prev) => ({
                                ...prev,
                                [p._id]: String(Math.max(0, draftQty - 5)),
                              }))
                            }
                            className="rounded border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:border-[#F97316]"
                          >
                            -5
                          </button>
                          <input
                            type="number"
                            min="0"
                            value={stockDrafts[p._id] ?? '0'}
                            onChange={(e) =>
                              setStockDrafts((prev) => ({ ...prev, [p._id]: e.target.value }))
                            }
                            className="w-20 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-center text-xs font-semibold outline-none focus:border-[#F97316]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setStockDrafts((prev) => ({
                                ...prev,
                                [p._id]: String(draftQty + 10),
                              }))
                            }
                            className="rounded border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:border-[#F97316]"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={savingId === p._id}
                          onClick={() => handleSaveStock(p._id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                            isDirty
                              ? 'bg-[#F97316] text-white hover:bg-orange-600'
                              : 'border border-[#E5E7EB] bg-white text-[#1F2937] hover:border-[#F97316] hover:text-[#F97316]'
                          }`}
                        >
                          {savingId === p._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Save className="h-3.5 w-3.5" />
                          )}
                          <span>Save</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
