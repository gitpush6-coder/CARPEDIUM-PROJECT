import { useState, useEffect, useCallback } from 'react';
import { Boxes, Save } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminEmptyState, AdminStatusBadge } from '../components/AdminUI.jsx';
import apiClient from '../../../services/apiClient.js';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [stockDrafts, setStockDrafts] = useState({});
  const [filterMode, setFilterMode] = useState('all');
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/products')
      .then((res) => {
        const list = res.data.data.items || [];
        setProducts(list);
        const drafts = {};
        list.forEach((p) => {
          drafts[p._id] = String(p.inventory ?? 0);
        });
        setStockDrafts(drafts);
      })
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load inventory'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveStock = async (productId) => {
    setError('');
    const nextVal = Math.max(0, Number(stockDrafts[productId] || 0));
    try {
      await apiClient.patch(`/admin/products/${productId}`, { inventory: nextVal });
      setStatusMsg('Inventory updated in MongoDB');
      setTimeout(() => setStatusMsg(''), 3000);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update stock');
    }
  };

  const visible = products.filter((p) => {
    if (filterMode === 'low') return p.inventory > 0 && p.inventory <= 10;
    if (filterMode === 'out') return p.inventory === 0;
    return true;
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="STOCK CONTROL"
        title="Inventory"
        description="Monitor live stock levels and adjust product inventory directly in MongoDB."
        actions={
          <div className="flex gap-2">
            {[
              { id: 'all', label: `All (${products.length})` },
              { id: 'low', label: 'Low Stock (<=10)' },
              { id: 'out', label: 'Out of Stock' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterMode(f.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  filterMode === f.id
                    ? 'bg-orange-500 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-orange-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      />

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard title={`Stock Ledger (${visible.length})`}>
        {!visible.length ? (
          <AdminEmptyState icon={Boxes} title="No Matching Inventory" description="No products match this stock threshold." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">Product</th>
                  <th className="py-2.5 pr-3">SKU</th>
                  <th className="py-2.5 pr-3">State</th>
                  <th className="py-2.5 pr-3">Quantity</th>
                  <th className="py-2.5 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-semibold text-slate-900">{p.name}</td>
                    <td className="py-3 pr-3 font-mono text-slate-600">{p.SKU}</td>
                    <td className="py-3 pr-3">
                      <AdminStatusBadge
                        status={p.inventory === 0 ? 'out_of_stock' : p.inventory <= 10 ? 'low_stock' : 'in_stock'}
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="number"
                        min={0}
                        value={stockDrafts[p._id] ?? ''}
                        onChange={(e) => setStockDrafts({ ...stockDrafts, [p._id]: e.target.value })}
                        className="w-24 rounded-md border border-slate-300 px-2.5 py-1 text-xs outline-none focus:border-orange-500"
                      />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSaveStock(p._id)}
                        className="inline-flex items-center gap-1 rounded-md bg-orange-500 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-orange-600"
                      >
                        <Save className="h-3 w-3" /> Save
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
