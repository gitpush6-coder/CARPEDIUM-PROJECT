import { useState, useEffect, useCallback, useMemo } from 'react';
import { Download, BarChart3, IndianRupee, ShoppingCart, Package, FileSpreadsheet } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminSalesChart,
  AdminEmptyState,
} from '../components/AdminUI.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

const PRESET_RANGES = [
  { id: 'all', label: 'All Time' },
  { id: '7d', label: 'Last 7 Days', days: 7 },
  { id: '30d', label: 'Last 30 Days', days: 30 },
  { id: '90d', label: 'Last 90 Days', days: 90 },
  { id: 'custom', label: 'Custom Dates' },
];

export default function AdminReportsPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [rangePreset, setRangePreset] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [oRes, pRes] = await Promise.all([
        apiClient.get('/admin/orders'),
        apiClient.get('/admin/products'),
      ]);
      setOrders(oRes.data?.data?.items || []);
      setProducts(pRes.data?.data?.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load report data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredOrders = useMemo(() => {
    const now = Date.now();
    return orders.filter((o) => {
      const ts = o.createdAt ? new Date(o.createdAt).getTime() : 0;
      if (!ts) return rangePreset === 'all';
      if (rangePreset === '7d' || rangePreset === '30d' || rangePreset === '90d') {
        const days = Number(rangePreset.replace('d', ''));
        return ts >= now - days * 86400000;
      }
      if (rangePreset === 'custom') {
        if (startDate && ts < new Date(`${startDate}T00:00:00`).getTime()) return false;
        if (endDate && ts > new Date(`${endDate}T23:59:59`).getTime()) return false;
      }
      return true;
    });
  }, [orders, rangePreset, startDate, endDate]);

  const metrics = useMemo(() => {
    const nonCancelled = filteredOrders.filter((o) => o.orderStatus !== 'cancelled');
    const grossRevenue = nonCancelled.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const paidRevenue = nonCancelled
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    const avgOrder = nonCancelled.length ? Math.round(grossRevenue / nonCancelled.length) : 0;
    const totalInventoryUnits = products.reduce((sum, p) => sum + Number(p.inventory || 0), 0);

    const dailyMap = new Map();
    const productMap = new Map();

    for (const o of nonCancelled) {
      const dayKey = o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : 'Unknown';
      const curDay = dailyMap.get(dayKey) || { _id: dayKey, revenue: 0, orders: 0 };
      curDay.revenue += Number(o.total || 0);
      curDay.orders += 1;
      dailyMap.set(dayKey, curDay);

      for (const item of o.items || []) {
        const pName = item.productSnapshot?.name || 'Product';
        const curProd = productMap.get(pName) || {
          name: pName,
          sku: item.productSnapshot?.SKU || '—',
          unitsSold: 0,
          revenue: 0,
        };
        curProd.unitsSold += Number(item.quantity || 0);
        curProd.revenue += Number(item.unitPrice || 0) * Number(item.quantity || 0);
        productMap.set(pName, curProd);
      }
    }

    const dailySales = [...dailyMap.values()].sort((a, b) => a._id.localeCompare(b._id));
    const productPerformance = [...productMap.values()].sort((a, b) => b.revenue - a.revenue);

    return {
      grossRevenue,
      paidRevenue,
      avgOrder,
      orderCount: nonCancelled.length,
      totalInventoryUnits,
      dailySales,
      productPerformance,
    };
  }, [filteredOrders, products]);

  const handleExportCsv = () => {
    const header = [
      'OrderNumber',
      'CustomerEmail',
      'TotalINR',
      'OrderStatus',
      'PaymentMethod',
      'PaymentStatus',
      'CreatedAt',
    ];
    const rows = filteredOrders.map((o) => [
      o.orderNumber,
      o.user?.email || '',
      o.total,
      o.orderStatus,
      o.paymentMethod,
      o.paymentStatus,
      o.createdAt || '',
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `carpe-diem-report-${rangePreset}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      filter: { rangePreset, startDate, endDate },
      summary: {
        grossRevenue: metrics.grossRevenue,
        paidRevenue: metrics.paidRevenue,
        orders: metrics.orderCount,
        averageOrderValue: metrics.avgOrder,
        totalInventoryUnits: metrics.totalInventoryUnits,
      },
      productPerformance: metrics.productPerformance,
      orders: filteredOrders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `carpe-diem-analytics-${rangePreset}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="BUSINESS ANALYTICS"
        title="Reports & Performance"
        description="Revenue analytics, product performance, date filters, and exportable order ledgers."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              disabled={!filteredOrders.length}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F2937] hover:border-[#F97316] disabled:opacity-40"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!filteredOrders.length}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        }
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Date Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {PRESET_RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRangePreset(r.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                rangePreset === r.id
                  ? 'bg-[#F97316] text-white'
                  : 'border border-[#E5E7EB] bg-[#F8F9FC] text-[#1F2937] hover:border-[#F97316]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {rangePreset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
              className="rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs outline-none focus:border-[#F97316]"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End date"
              className="rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs outline-none focus:border-[#F97316]"
            />
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Filtered Revenue"
          value={formatCurrency(metrics.grossRevenue)}
          hint={`Paid: ${formatCurrency(metrics.paidRevenue)}`}
          icon={IndianRupee}
          accent
        />
        <AdminStatCard
          label="Orders in Period"
          value={metrics.orderCount}
          hint="Non-cancelled orders"
          icon={ShoppingCart}
        />
        <AdminStatCard
          label="Average Order Value"
          value={formatCurrency(metrics.avgOrder)}
          hint="Per order in period"
          icon={BarChart3}
        />
        <AdminStatCard
          label="Inventory Units"
          value={metrics.totalInventoryUnits}
          hint={`Across ${products.length} catalog records`}
          icon={Package}
        />
      </div>

      <AdminCard title="Sales Performance Chart" subtitle="Filtered daily revenue from carpe_diem.orders">
        {isLoading ? (
          <div className="h-56 animate-pulse rounded-lg bg-[#F8F9FC]" />
        ) : (
          <AdminSalesChart data={metrics.dailySales} />
        )}
      </AdminCard>

      <AdminCard
        title={`Product Performance (${metrics.productPerformance.length})`}
        subtitle="Units sold and revenue breakdown across orders in the selected timeframe"
      >
        {!metrics.productPerformance.length ? (
          <AdminEmptyState
            icon={BarChart3}
            title="No Sales Data for Selected Period"
            description="Widen your date range or wait for orders in this timeframe."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F8F9FC] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Units Sold</th>
                  <th className="px-4 py-3">Revenue Share</th>
                  <th className="px-4 py-3 text-right">Total Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {metrics.productPerformance.map((row) => {
                  const pct = metrics.grossRevenue
                    ? Math.round((row.revenue / metrics.grossRevenue) * 100)
                    : 0;
                  return (
                    <tr key={row.name} className="hover:bg-[#F8F9FC]">
                      <td className="px-4 py-3 font-semibold text-[#1F2937]">{row.name}</td>
                      <td className="px-4 py-3 font-medium text-slate-700">{row.unitsSold}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                            <div
                              style={{ width: `${Math.max(4, pct)}%` }}
                              className="h-full rounded-full bg-[#F97316]"
                            />
                          </div>
                          <span className="text-[11px] text-slate-500">{pct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-[#1F2937]">
                        {formatCurrency(row.revenue)}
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
