import { useState, useEffect, useCallback } from 'react';
import { Download, BarChart3 } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminStatCard, AdminSalesChart } from '../components/AdminUI.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

export default function AdminReportsPage() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [sRes, oRes, pRes] = await Promise.all([
        apiClient.get('/admin/stats'),
        apiClient.get('/admin/orders'),
        apiClient.get('/admin/products'),
      ]);
      setStats(sRes.data.data);
      setOrders(oRes.data.data.items || []);
      setProducts(pRes.data.data.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load report data');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleExportCsv = () => {
    const header = ['OrderNumber', 'CustomerEmail', 'TotalINR', 'OrderStatus', 'PaymentMethod', 'PaymentStatus', 'CreatedAt'];
    const rows = orders.map((o) => [
      o.orderNumber,
      o.user?.email || '',
      o.total,
      o.orderStatus,
      o.paymentMethod,
      o.paymentStatus,
      o.createdAt || '',
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `carpe-diem-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const avgOrderValue = orders.length ? Math.round((stats?.totalOrderValue || 0) / orders.length) : 0;
  const totalInventoryUnits = products.reduce((sum, p) => sum + Number(p.inventory || 0), 0);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="BUSINESS ANALYTICS"
        title="Reports &amp; Exports"
        description="Real revenue, inventory valuation, and downloadable order reports computed from MongoDB Atlas."
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!orders.length}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Orders CSV</span>
          </button>
        }
      />

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AdminStatCard label="Gross Order Value" value={formatCurrency(stats?.totalOrderValue || 0)} icon={BarChart3} accent />
        <AdminStatCard label="Average Order Value" value={formatCurrency(avgOrderValue)} icon={BarChart3} />
        <AdminStatCard label="Total Inventory Units" value={totalInventoryUnits} hint={`Across ${products.length} products`} icon={BarChart3} />
      </div>

      <AdminCard title="Daily Order Revenue" subtitle="Real daily totals from carpe_diem.orders">
        <AdminSalesChart data={stats?.dailySales || []} />
      </AdminCard>
    </div>
  );
}
