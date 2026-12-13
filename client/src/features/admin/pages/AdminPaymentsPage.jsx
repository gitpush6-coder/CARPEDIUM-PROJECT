import { useState, useEffect, useCallback } from 'react';
import { CreditCard } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminEmptyState, AdminStatusBadge } from '../components/AdminUI.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/payments')
      .then((res) => {
        const d = res.data.data || {};
        setPayments(d.items || []);
        setOrders(d.orders || []);
        setRazorpayConfigured(Boolean(d.razorpayConfigured));
      })
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load payment records'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="TRANSACTIONS"
        title="Payments"
        description="Live gateway transaction logs (carpe_diem.payments) and order payment statuses."
        actions={
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              razorpayConfigured
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            {razorpayConfigured ? 'Razorpay Keys Active' : 'Razorpay Keys Pending in server/.env'}
          </span>
        }
      />

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <AdminCard title={`Gateway Transactions (${payments.length})`}>
        {!payments.length ? (
          <AdminEmptyState
            icon={CreditCard}
            title="No Online Gateway Transactions"
            description="Razorpay payment creation and verification records stored in carpe_diem.payments will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">Gateway Order ID</th>
                  <th className="py-2.5 pr-3">Transaction ID</th>
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3 pr-3 font-mono text-slate-700">{p.gatewayOrderId || '—'}</td>
                    <td className="py-3 pr-3 font-mono text-slate-600">{p.transactionId || '—'}</td>
                    <td className="py-3 pr-3 font-semibold text-slate-900">{p.order?.orderNumber || '—'}</td>
                    <td className="py-3 pr-3 font-semibold text-slate-900">{formatCurrency(p.amount)}</td>
                    <td className="py-3"><AdminStatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <AdminCard title={`Order Payment Ledger (${orders.length})`}>
        {!orders.length ? (
          <AdminEmptyState icon={CreditCard} title="No Order Payments Yet" description="All COD and Razorpay orders placed on the storefront appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Method</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 pr-3 font-semibold text-slate-900">{o.orderNumber}</td>
                    <td className="py-3 pr-3 text-slate-600">{o.user?.email || '—'}</td>
                    <td className="py-3 pr-3 uppercase text-slate-700">{o.paymentMethod}</td>
                    <td className="py-3 pr-3 font-semibold text-slate-900">{formatCurrency(o.total)}</td>
                    <td className="py-3"><AdminStatusBadge status={o.paymentStatus} /></td>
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
