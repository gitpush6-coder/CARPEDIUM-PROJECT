import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  IndianRupee,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCcw,
  Plus,
  Download,
  Search,
  Eye,
  CreditCard,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { AdminStatusBadge, AdminEmptyState } from '../components/AdminUI.jsx';
import ManualPaymentModal from '../components/ManualPaymentModal.jsx';
import PaymentDetailsDrawer from '../components/PaymentDetailsDrawer.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

const PAGE_SIZE = 10;
const TIMEFRAMES = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
];

function getPeriodKey(dateStr, timeframe) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  if (timeframe === 'yearly') return `${y}`;
  if (timeframe === 'monthly') return `${y}-${m}`;
  if (timeframe === 'weekly') {
    const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((tmp - yearStart) / 86400000 + 1) / 7);
    return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  }
  return `${y}-${m}-${day}`;
}

function FintechMetricCard({ label, value, subtitle, icon: Icon, dark = false, accent = false }) {
  return (
    <div
      className={`rounded-xl border p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        dark
          ? 'border-[#080D1B] bg-gradient-to-br from-[#080D1B] to-[#131B33] text-white'
          : 'border-[#E8EAF0] bg-white text-[#171923] hover:border-[#F97316]/60'
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p
            className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${
              dark ? 'text-slate-300' : 'text-[#718096]'
            }`}
          >
            {label}
          </p>
          <p className="mt-1.5 truncate text-xl font-bold tracking-tight">{value}</p>
          {subtitle && (
            <p className={`mt-1 truncate text-[11px] ${dark ? 'text-slate-300' : 'text-[#718096]'}`}>
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              dark
                ? 'bg-[#F97316] text-white'
                : accent
                  ? 'bg-orange-50 text-[#F97316]'
                  : 'bg-[#F5F6FA] text-[#171923]'
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [metrics, setMetrics] = useState({
    totalCollectedRevenue: 0,
    pendingCollections: 0,
    pendingOrdersCount: 0,
    successfulPaymentsCount: 0,
    failedPaymentsCount: 0,
    totalRefunds: 0,
  });
  const [methodBreakdown, setMethodBreakdown] = useState({
    razorpayCount: 0,
    razorpayVolume: 0,
    codCount: 0,
    codVolume: 0,
  });
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);

  const [timeframe, setTimeframe] = useState('monthly');
  const [search, setSearch] = useState('');
  const [datePreset, setDatePreset] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [prefillOrder, setPrefillOrder] = useState(null);
  const [selectedEntryId, setSelectedEntryId] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    setIsLoading(true);
    setError('');
    apiClient
      .get('/admin/payments')
      .then((res) => {
        const d = res.data?.data || {};
        setPayments(d.items || []);
        setOrders(d.orders || []);
        if (d.metrics) setMetrics(d.metrics);
        if (d.methodBreakdown) setMethodBreakdown(d.methodBreakdown);
        setRazorpayConfigured(Boolean(d.razorpayConfigured));
      })
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load payment records'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Unified non-duplicating transaction ledger: real Payment docs + Orders without any non-voided Payment doc
  const unifiedLedger = useMemo(() => {
    const ordersCoveredByActivePayment = new Set(
      payments
        .filter((p) => p.status !== 'voided' && p.order?._id)
        .map((p) => String(p.order._id))
    );

    const paymentRows = payments.map((p) => ({
      key: `pay-${p._id}`,
      recordType: 'payment',
      payment: p,
      order: p.order,
      user: p.user || p.order?.user,
      displayTxId: p.transactionId || p.gatewayOrderId || `TXN-${String(p._id).slice(-6).toUpperCase()}`,
      orderNumber: p.order?.orderNumber || '—',
      amount: Number(p.amount || 0),
      method: p.gateway,
      status: p.status,
      date: p.createdAt,
    }));

    const pendingOrderRows = orders
      .filter((o) => !ordersCoveredByActivePayment.has(String(o._id)) && o.orderStatus !== 'cancelled')
      .map((o) => ({
        key: `ord-${o._id}`,
        recordType: 'order_pending',
        payment: null,
        order: o,
        user: o.user,
        displayTxId: o.paymentStatus === 'paid' ? `LEGACY-${o.orderNumber}` : `AWAITING-${String(o.paymentMethod).toUpperCase()}`,
        orderNumber: o.orderNumber,
        amount: Number(o.total || 0),
        method: o.paymentMethod,
        status: o.paymentStatus,
        date: o.createdAt,
      }));

    return [...paymentRows, ...pendingOrderRows];
  }, [payments, orders]);

  // Dynamic Revenue Trend Chart from verified captured/paid transactions ONLY
  const chartPoints = useMemo(() => {
    const map = new Map();
    for (const row of unifiedLedger) {
      const isCollected = row.status === 'captured' || row.status === 'paid';
      if (!isCollected) continue;
      const net =
        row.recordType === 'payment'
          ? Math.max(0, row.amount - Number(row.payment?.refundAmount || 0))
          : row.amount;
      const key = getPeriodKey(row.date, timeframe);
      const cur = map.get(key) || { label: key, revenue: 0, count: 0 };
      cur.revenue += net;
      cur.count += 1;
      map.set(key, cur);
    }
    return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
  }, [unifiedLedger, timeframe]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    const matched = unifiedLedger.filter((row) => {
      if (
        q &&
        !row.displayTxId?.toLowerCase().includes(q) &&
        !row.orderNumber?.toLowerCase().includes(q) &&
        !row.user?.name?.toLowerCase().includes(q) &&
        !row.user?.email?.toLowerCase().includes(q) &&
        !row.payment?.evidenceReference?.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (methodFilter !== 'all' && String(row.method).toLowerCase() !== methodFilter) return false;
      if (statusFilter !== 'all') {
        if (statusFilter === 'collected' && row.status !== 'captured' && row.status !== 'paid') {
          return false;
        }
        if (statusFilter === 'pending' && row.status !== 'pending' && row.status !== 'created') {
          return false;
        }
        if (
          ['failed', 'refunded', 'voided'].includes(statusFilter) &&
          row.status !== statusFilter
        ) {
          return false;
        }
      }
      if (datePreset !== 'all' && row.date) {
        const ts = new Date(row.date).getTime();
        const days = datePreset === 'today' ? 1 : datePreset === '7d' ? 7 : 30;
        if (ts < now - days * 86400000) return false;
      }
      return true;
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
    });
    return sorted;
  }, [unifiedLedger, search, methodFilter, statusFilter, datePreset, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [search, methodFilter, statusFilter, datePreset, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const selectedEntry = useMemo(
    () => unifiedLedger.find((r) => r.key === selectedEntryId) || null,
    [unifiedLedger, selectedEntryId]
  );

  const totalMethodOrders = methodBreakdown.razorpayCount + methodBreakdown.codCount;
  const razorpayPct = totalMethodOrders
    ? Math.round((methodBreakdown.razorpayCount / totalMethodOrders) * 100)
    : 0;
  const codPct = totalMethodOrders ? 100 - razorpayPct : 0;

  const handleExportCsv = () => {
    const header = [
      'TransactionID',
      'OrderID',
      'CustomerName',
      'CustomerEmail',
      'AmountINR',
      'Method',
      'Status',
      'Date',
    ];
    const rows = filteredRows.map((r) => [
      r.displayTxId,
      r.orderNumber,
      r.user?.name || '',
      r.user?.email || '',
      r.amount,
      r.method,
      r.status,
      r.date || '',
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `carpe-diem-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const maxChartRev = Math.max(...chartPoints.map((c) => c.revenue), 1);

  return (
    <div className="space-y-5 bg-[#F5F6FA] text-[#171923]">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F97316]">
            FINTECH LEDGER & RECONCILIATION
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#171923]">Payments</h1>
          <p className="mt-0.5 text-xs text-[#718096]">
            Real-time collections, Razorpay gateway logs, COD reconciliation, and refund workflows.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
              razorpayConfigured
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {razorpayConfigured ? 'Razorpay Live' : 'Razorpay Keys Pending in server/.env'}
          </span>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!filteredRows.length}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8EAF0] bg-white px-3.5 py-2 text-xs font-semibold text-[#171923] shadow-2xs hover:border-[#F97316] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPrefillOrder(null);
              setManualModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" />
            <span>Add Manual Payment</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">
          {notice}
        </div>
      )}

      {/* 2. Five Executive Payment Overview KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <FintechMetricCard
          label="Total Collected Revenue"
          value={formatCurrency(metrics.totalCollectedRevenue)}
          subtitle="Verified captured payments only"
          icon={IndianRupee}
          dark
        />
        <FintechMetricCard
          label="Pending Collections"
          value={formatCurrency(metrics.pendingCollections)}
          subtitle={`${metrics.pendingOrdersCount} pending COD / unpaid order(s)`}
          icon={Clock}
          accent
        />
        <FintechMetricCard
          label="Successful Payments"
          value={metrics.successfulPaymentsCount}
          subtitle="Verified captured entries"
          icon={CheckCircle2}
        />
        <FintechMetricCard
          label="Failed Payments"
          value={metrics.failedPaymentsCount}
          subtitle="Signature / collection failures"
          icon={XCircle}
        />
        <FintechMetricCard
          label="Total Refunds"
          value={formatCurrency(metrics.totalRefunds)}
          subtitle="Processed reversals"
          icon={RefreshCcw}
        />
      </div>

      {/* 3. Payment Analytics Section (Left: Trend Chart, Right: Method Breakdown) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-[#E8EAF0] bg-white p-5 shadow-2xs lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#171923]">Collected Revenue Trend</h2>
              <p className="text-[11px] text-[#718096]">
                Calculated strictly from verified successful payments (pending COD excluded)
              </p>
            </div>
            <div className="flex rounded-lg border border-[#E8EAF0] bg-[#F5F6FA] p-0.5">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setTimeframe(tf.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    timeframe === tf.id
                      ? 'bg-white text-[#171923] shadow-2xs'
                      : 'text-[#718096] hover:text-[#171923]'
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </div>

          {!chartPoints.length ? (
            <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-[#E8EAF0] bg-[#F5F6FA] px-4 text-center text-xs text-[#718096]">
              No verified captured payments recorded yet. Pending COD orders appear under Pending Collections until receipt verification.
            </div>
          ) : (
            <div className="flex h-44 items-end gap-3 border-b border-[#E8EAF0] px-2 pb-2 pt-4">
              {chartPoints.map((pt) => {
                const heightPct = Math.max(10, Math.round((pt.revenue / maxChartRev) * 100));
                return (
                  <div key={pt.label} className="group flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-32 w-full items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        title={`${pt.label}: ${formatCurrency(pt.revenue)} (${pt.count} payments)`}
                        className="w-full max-w-[42px] rounded-t-md bg-gradient-to-t from-[#F97316] to-orange-400 transition-all group-hover:from-orange-600 group-hover:to-[#F97316]"
                      />
                    </div>
                    <span className="text-[10px] font-medium text-[#718096]">{pt.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-[#E8EAF0] bg-white p-5 shadow-2xs lg:col-span-4">
          <div>
            <h2 className="text-sm font-bold text-[#171923]">Payment Method Breakdown</h2>
            <p className="text-[11px] text-[#718096]">
              Order share across Razorpay Online vs COD
            </p>

            {/* Stacked Progress Bar */}
            <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-[#F5F6FA]">
              <div className="flex h-full w-full">
                {razorpayPct > 0 && (
                  <div style={{ width: `${razorpayPct}%` }} className="bg-[#080D1B]" />
                )}
                {codPct > 0 && (
                  <div style={{ width: `${codPct}%` }} className="bg-[#F97316]" />
                )}
              </div>
            </div>

            <div className="mt-5 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-[#E8EAF0] bg-[#F5F6FA] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#080D1B]" />
                  <div>
                    <p className="font-bold text-[#171923]">Razorpay Online</p>
                    <p className="text-[10px] text-[#718096]">
                      {methodBreakdown.razorpayCount} order(s)
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#171923]">{razorpayPct}%</p>
                  <p className="text-[10px] text-[#718096]">
                    {formatCurrency(methodBreakdown.razorpayVolume)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#E8EAF0] bg-[#F5F6FA] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F97316]" />
                  <div>
                    <p className="font-bold text-[#171923]">Cash on Delivery (COD)</p>
                    <p className="text-[10px] text-[#718096]">
                      {methodBreakdown.codCount} order(s)
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#171923]">{codPct}%</p>
                  <p className="text-[10px] text-[#718096]">
                    {formatCurrency(methodBreakdown.codVolume)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-[10px] text-[#718096]">
            {totalMethodOrders} total active order(s) tracked without duplicate transaction counting.
          </p>
        </section>
      </div>

      {/* 4. Transaction Management Table */}
      <section className="overflow-hidden rounded-xl border border-[#E8EAF0] bg-white shadow-2xs">
        <div className="space-y-3 border-b border-[#E8EAF0] p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#718096]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Txn ID, Order #, customer or UTR..."
                className="w-full rounded-lg border border-[#E8EAF0] bg-[#F5F6FA] py-2 pl-9 pr-3 text-xs text-[#171923] outline-none focus:border-[#F97316] focus:bg-white"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={datePreset}
                onChange={(e) => setDatePreset(e.target.value)}
                className="w-full rounded-lg border border-[#E8EAF0] bg-white px-2.5 py-2 text-xs text-[#171923] outline-none focus:border-[#F97316]"
              >
                <option value="all">All Dates</option>
                <option value="today">Last 24h</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E8EAF0] bg-white px-2.5 py-2 text-xs text-[#171923] outline-none focus:border-[#F97316]"
              >
                <option value="all">All Methods</option>
                <option value="razorpay">Razorpay</option>
                <option value="cod">COD</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E8EAF0] bg-white px-2.5 py-2 text-xs text-[#171923] outline-none focus:border-[#F97316]"
              >
                <option value="all">All Statuses</option>
                <option value="collected">Captured / Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
                <option value="voided">Voided</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-lg border border-[#E8EAF0] bg-white px-2.5 py-2 text-xs text-[#171923] outline-none focus:border-[#F97316]"
              >
                <option value="newest">Newest First</option>
                <option value="amount-desc">Amount: High–Low</option>
                <option value="amount-asc">Amount: Low–High</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#718096]">
            <span>
              Showing <strong className="text-[#171923]">{filteredRows.length}</strong> transaction ledger entries
            </span>
            {(search || datePreset !== 'all' || methodFilter !== 'all' || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setDatePreset('all');
                  setMethodFilter('all');
                  setStatusFilter('all');
                  setSortBy('newest');
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#F97316] hover:underline"
              >
                <RotateCcw className="h-3 w-3" /> Reset Filters
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-[#F5F6FA]" />
            ))}
          </div>
        ) : !paginatedRows.length ? (
          <div className="p-6">
            <AdminEmptyState
              icon={CreditCard}
              title="No Transactions Found"
              description="No payment records match your search or filter criteria."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E8EAF0] bg-[#F5F6FA] text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  <th className="px-5 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment Method</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAF0]">
                {paginatedRows.map((row) => (
                  <tr
                    key={row.key}
                    className={`transition-colors hover:bg-[#F5F6FA] ${
                      row.status === 'voided' ? 'opacity-60' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-mono font-semibold text-[#171923]">{row.displayTxId}</p>
                      <span className="text-[10px] uppercase text-[#718096]">
                        {row.recordType === 'payment'
                          ? `${row.payment.source} · ${row.payment.reconciliationStatus}`
                          : 'Order awaiting receipt'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#171923]">{row.orderNumber}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#171923]">{row.user?.name || 'Customer'}</p>
                      <p className="text-[11px] text-[#718096]">{row.user?.email || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#171923]">
                      {formatCurrency(row.amount)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold uppercase text-[#171923]">
                      {row.method}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3.5 text-[#718096]">
                      {row.date ? new Date(row.date).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {row.recordType === 'order_pending' && (
                          <button
                            type="button"
                            onClick={() => {
                              setPrefillOrder(row.order);
                              setManualModalOpen(true);
                            }}
                            className="rounded-lg bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-[#F97316] hover:bg-orange-100"
                          >
                            Record Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedEntryId(row.key)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E8EAF0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#171923] hover:border-[#F97316] hover:text-[#F97316]"
                        >
                          <Eye className="h-3.5 w-3.5" /> Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredRows.length > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-[#E8EAF0] px-5 py-3 text-xs">
            <span className="text-[#718096]">
              Page {safePage} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E8EAF0] px-2.5 py-1 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E8EAF0] px-2.5 py-1 disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      <ManualPaymentModal
        isOpen={manualModalOpen}
        orders={orders}
        prefillOrder={prefillOrder}
        onClose={() => {
          setManualModalOpen(false);
          setPrefillOrder(null);
        }}
        onSaved={() => {
          setNotice('Payment recorded in MongoDB Atlas');
          window.setTimeout(() => setNotice(''), 3200);
          load();
        }}
      />

      <PaymentDetailsDrawer
        entry={selectedEntry}
        razorpayConfigured={razorpayConfigured}
        onClose={() => setSelectedEntryId(null)}
        onUpdated={() => load()}
        onRequestRecordCollection={(order) => {
          setPrefillOrder(order);
          setManualModalOpen(true);
        }}
      />
    </div>
  );
}
