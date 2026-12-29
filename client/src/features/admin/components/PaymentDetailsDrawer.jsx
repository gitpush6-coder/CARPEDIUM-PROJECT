import { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  ShieldCheck,
  RefreshCcw,
  Ban,
  Download,
  Save,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  User,
  ShoppingBag,
} from 'lucide-react';
import { AdminStatusBadge } from './AdminUI.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

export default function PaymentDetailsDrawer({
  entry,
  razorpayConfigured,
  onClose,
  onUpdated,
  onRequestRecordCollection,
}) {
  const [adminNotes, setAdminNotes] = useState('');
  const [reconciliationStatus, setReconciliationStatus] = useState('unreconciled');
  const [evidenceReference, setEvidenceReference] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [manualTxnId, setManualTxnId] = useState('');

  const [refundOpen, setRefundOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');

  const [voidOpen, setVoidOpen] = useState(false);
  const [voidReason, setVoidReason] = useState('');

  const [busyAction, setBusyAction] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!entry) return;
    setError('');
    setNotice('');
    setRefundOpen(false);
    setVoidOpen(false);
    setVoidReason('');
    setRefundReason('');

    if (entry.recordType === 'payment') {
      const p = entry.payment;
      setAdminNotes(p.adminNotes || '');
      setReconciliationStatus(p.reconciliationStatus || 'unreconciled');
      setEvidenceReference(p.evidenceReference || '');
      setManualAmount(String(p.amount ?? ''));
      setManualTxnId(p.transactionId || '');
      const remaining = Math.max(0, Number(p.amount || 0) - Number(p.refundAmount || 0));
      setRefundAmount(String(remaining || ''));
    }
  }, [entry]);

  useEffect(() => {
    if (!entry) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entry, onClose]);

  if (!entry) return null;

  const isVirtualOrder = entry.recordType === 'order_pending';
  const payment = entry.payment;
  const order = entry.order || payment?.order;
  const customer = entry.user || payment?.user || order?.user;
  const isManual = payment?.source === 'manual';
  const isCaptured = payment?.status === 'captured';
  const remainingRefundable = payment
    ? Math.max(0, Number(payment.amount || 0) - Number(payment.refundAmount || 0))
    : 0;

  const flashNotice = (msg) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3200);
  };

  const handleDownloadReceipt = () => {
    const lines = [
      'CARPE DIEM — PAYMENT TRANSACTION RECEIPT',
      '========================================',
      `Transaction Ref : ${entry.displayTxId}`,
      `Order Number    : ${order?.orderNumber || '—'}`,
      `Customer        : ${customer?.name || '—'} (${customer?.email || '—'})`,
      `Method          : ${String(entry.method || '').toUpperCase()} (${isVirtualOrder ? 'Awaiting COD' : payment?.source})`,
      `Amount          : ${formatCurrency(entry.amount)} INR`,
      `Refunded        : ${formatCurrency(payment?.refundAmount || 0)} INR`,
      `Status          : ${String(entry.status).toUpperCase()}`,
      `Reconciliation  : ${payment?.reconciliationStatus || 'pending'}`,
      `Razorpay Order  : ${payment?.gatewayOrderId || 'N/A'}`,
      `Evidence Ref    : ${payment?.evidenceReference || 'N/A'}`,
      `Recorded Date   : ${entry.date ? new Date(entry.date).toISOString() : '—'}`,
      '========================================',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${order?.orderNumber || entry.displayTxId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateReconciliation = async (e) => {
    e.preventDefault();
    if (!payment?._id) return;
    setError('');
    setBusyAction('save');
    try {
      const payload = {
        adminNotes,
        reconciliationStatus,
        evidenceReference,
      };
      if (isManual && payment.status !== 'voided' && payment.status !== 'refunded') {
        payload.amount = Number(manualAmount);
        payload.transactionId = manualTxnId;
      }
      const res = await apiClient.patch(`/admin/payments/${payment._id}`, payload);
      flashNotice('Payment details updated in MongoDB');
      onUpdated?.(res.data?.data?.payment);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update payment record');
    } finally {
      setBusyAction('');
    }
  };

  const handleVerifyPayment = async () => {
    if (!payment?._id) return;
    setError('');
    setBusyAction('verify');
    try {
      const res = await apiClient.post(`/admin/payments/${payment._id}/verify`, {
        evidenceReference: evidenceReference.trim(),
      });
      flashNotice('Payment verified and reconciled');
      onUpdated?.(res.data?.data?.payment);
    } catch (err) {
      setError(err?.response?.data?.message || 'Verification failed');
    } finally {
      setBusyAction('');
    }
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!payment?._id) return;
    setError('');
    setBusyAction('refund');
    try {
      const res = await apiClient.post(`/admin/payments/${payment._id}/refund`, {
        amount: Number(refundAmount),
        reason: refundReason.trim(),
      });
      setRefundOpen(false);
      flashNotice('Refund processed and logged');
      onUpdated?.(res.data?.data?.payment);
    } catch (err) {
      setError(err?.response?.data?.message || 'Refund could not be processed');
    } finally {
      setBusyAction('');
    }
  };

  const handleVoidSubmit = async (e) => {
    e.preventDefault();
    if (!payment?._id) return;
    setError('');
    setBusyAction('void');
    try {
      const res = await apiClient.post(`/admin/payments/${payment._id}/void`, {
        reason: voidReason.trim(),
      });
      setVoidOpen(false);
      flashNotice('Manual entry voided with audit history preserved');
      onUpdated?.(res.data?.data?.payment);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to void payment');
    } finally {
      setBusyAction('');
    }
  };

  const timeline = payment?.auditLogs || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#080D1B]/60 backdrop-blur-[1px]" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Payment Details"
        className="relative z-10 flex h-full w-full flex-col border-l border-[#E8EAF0] bg-white shadow-2xl sm:max-w-2xl"
      >
        {/* Drawer Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E8EAF0] bg-white px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F97316]">
                {isVirtualOrder ? 'AWAITING COLLECTION' : `${String(payment.source).toUpperCase()} TRANSACTION`}
              </p>
              <AdminStatusBadge status={entry.status} />
            </div>
            <h2 className="mt-0.5 truncate font-mono text-base font-bold text-[#171923]">
              {entry.displayTxId}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8EAF0] bg-white px-3 py-1.5 text-xs font-semibold text-[#171923] hover:border-[#F97316] hover:text-[#F97316]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Receipt</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="rounded-lg p-2 text-[#718096] hover:bg-slate-100 hover:text-[#171923]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Independently Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto bg-[#F5F6FA] p-6 text-xs text-[#171923]">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-medium text-red-700">
              {error}
            </div>
          )}
          {notice && (
            <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 font-semibold text-orange-800">
              {notice}
            </div>
          )}

          {/* Amount Hero Strip */}
          <section className="rounded-xl bg-gradient-to-br from-[#080D1B] to-[#131C36] p-5 text-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                  Transaction Amount
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight">
                  {formatCurrency(entry.amount)}
                </p>
                {Number(payment?.refundAmount || 0) > 0 && (
                  <p className="mt-1 text-[11px] text-orange-300">
                    Refunded: {formatCurrency(payment.refundAmount)} · Net Collected:{' '}
                    {formatCurrency(Math.max(0, Number(entry.amount) - Number(payment.refundAmount)))}
                  </p>
                )}
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase">
                  <CreditCard className="h-3.5 w-3.5 text-[#F97316]" />
                  {entry.method}
                </span>
                <p className="mt-1.5 text-[11px] text-slate-300">
                  {entry.date ? new Date(entry.date).toLocaleString() : '—'}
                </p>
              </div>
            </div>
          </section>

          {/* Customer & Order Grid */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E8EAF0] bg-white p-4 shadow-2xs">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#718096]">
                <User className="h-3.5 w-3.5 text-[#F97316]" />
                <span>Customer Details</span>
              </div>
              <p className="font-bold text-[#171923]">{customer?.name || 'Customer'}</p>
              <p className="mt-0.5 text-[#718096]">{customer?.email || '—'}</p>
              {customer?.phone && <p className="mt-0.5 text-[#718096]">Ph: {customer.phone}</p>}
            </div>

            <div className="rounded-xl border border-[#E8EAF0] bg-white p-4 shadow-2xs">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#718096]">
                <ShoppingBag className="h-3.5 w-3.5 text-[#F97316]" />
                <span>Linked Order</span>
              </div>
              <p className="font-bold text-[#171923]">{order?.orderNumber || '—'}</p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {order?.orderStatus && <AdminStatusBadge status={order.orderStatus} />}
                {order?.paymentStatus && <AdminStatusBadge status={order.paymentStatus} />}
              </div>
              <p className="mt-1.5 text-[#718096]">
                Order Total: <strong className="text-[#171923]">{formatCurrency(order?.total || entry.amount)}</strong>
              </p>
            </div>
          </section>

          {/* Virtual Pending Order CTA */}
          {isVirtualOrder ? (
            <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 space-y-3">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-bold text-amber-900">
                    Pending Collection — Not Counted as Collected Revenue
                  </p>
                  <p className="mt-1 text-amber-800">
                    This COD order has no captured payment transaction record yet. Once cash/UPI is actually received on delivery, record a verified collection entry with receipt evidence.
                  </p>
                </div>
              </div>
              {order?.orderStatus !== 'cancelled' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRequestRecordCollection?.(order);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-2 font-semibold text-white hover:bg-orange-600"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Record Received Collection</span>
                </button>
              )}
            </section>
          ) : (
            <>
              {/* Gateway & Reconciliation Details */}
              <section className="rounded-xl border border-[#E8EAF0] bg-white p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8EAF0] pb-2.5">
                  <h3 className="font-bold uppercase tracking-wider text-[#171923]">
                    Verification & Reconciliation
                  </h3>
                  <span className="rounded-full bg-[#F5F6FA] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#718096]">
                    {payment.source === 'gateway' ? 'Verified Gateway Mode' : 'Manual Admin Entry'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <span className="block text-[10px] uppercase text-[#718096]">Razorpay Order ID</span>
                    <span className="font-mono font-semibold text-[#171923]">
                      {payment.gatewayOrderId || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase text-[#718096]">
                      Payment / Transaction ID
                    </span>
                    <span className="font-mono font-semibold text-[#171923]">
                      {payment.transactionId || '—'}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleUpdateReconciliation} className="space-y-3 border-t border-[#E8EAF0] pt-3">
                  {isManual && payment.status !== 'voided' && payment.status !== 'refunded' && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-semibold">Amount (INR)</label>
                        <input
                          type="number"
                          min="1"
                          step="0.01"
                          value={manualAmount}
                          onChange={(e) => setManualAmount(e.target.value)}
                          className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 outline-none focus:border-[#F97316]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold">Transaction / Receipt ID</label>
                        <input
                          value={manualTxnId}
                          onChange={(e) => setManualTxnId(e.target.value)}
                          className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 font-mono outline-none focus:border-[#F97316]"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-semibold">Reconciliation Status</label>
                      <select
                        value={reconciliationStatus}
                        onChange={(e) => setReconciliationStatus(e.target.value)}
                        className="w-full rounded-lg border border-[#E8EAF0] bg-white px-3 py-2 outline-none focus:border-[#F97316]"
                      >
                        <option value="unreconciled">Unreconciled</option>
                        <option value="reconciled">Reconciled</option>
                        <option value="disputed">Disputed</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">Evidence / Slip Reference</label>
                      <input
                        value={evidenceReference}
                        onChange={(e) => setEvidenceReference(e.target.value)}
                        placeholder="UTR / Cash Slip Ref"
                        className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 outline-none focus:border-[#F97316]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-semibold">Admin Notes</label>
                    <textarea
                      rows={2}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Reconciliation remarks or settlement details..."
                      className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 outline-none focus:border-[#F97316]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {payment.status !== 'captured' &&
                      payment.status !== 'refunded' &&
                      payment.status !== 'voided' && (
                        <button
                          type="button"
                          disabled={Boolean(busyAction)}
                          onClick={handleVerifyPayment}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {busyAction === 'verify' ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ShieldCheck className="h-3.5 w-3.5" />
                          )}
                          <span>Verify Payment</span>
                        </button>
                      )}

                    <button
                      type="submit"
                      disabled={Boolean(busyAction)}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-2 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                      {busyAction === 'save' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>Save Notes & Reconciliation</span>
                    </button>
                  </div>
                </form>
              </section>

              {/* Refund Details / Action */}
              {(isCaptured || Number(payment.refundAmount || 0) > 0) && (
                <section className="rounded-xl border border-[#E8EAF0] bg-white p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold uppercase tracking-wider text-[#171923]">
                      Refund Information
                    </h3>
                    {isCaptured && remainingRefundable > 0 && (
                      <button
                        type="button"
                        onClick={() => setRefundOpen((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E8EAF0] px-3 py-1 font-semibold text-[#171923] hover:border-[#F97316] hover:text-[#F97316]"
                      >
                        <RefreshCcw className="h-3 w-3" />
                        <span>{refundOpen ? 'Cancel' : 'Initiate Refund'}</span>
                      </button>
                    )}
                  </div>

                  {Number(payment.refundAmount || 0) > 0 ? (
                    <div className="rounded-lg border border-[#E8EAF0] bg-[#F5F6FA] p-3 space-y-1">
                      <p>
                        <strong>Refunded Amount:</strong> {formatCurrency(payment.refundAmount)}
                      </p>
                      <p>
                        <strong>Reason:</strong> {payment.refundReason || '—'}
                      </p>
                      {payment.refundId && (
                        <p className="font-mono">
                          <strong>Gateway Refund ID:</strong> {payment.refundId}
                        </p>
                      )}
                      {payment.refundedAt && (
                        <p className="text-[#718096]">
                          Processed: {new Date(payment.refundedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-[#718096]">
                      No refunds issued against this transaction. Eligible refundable balance:{' '}
                      <strong className="text-[#171923]">{formatCurrency(remainingRefundable)}</strong>.
                    </p>
                  )}

                  {refundOpen && (
                    <form onSubmit={handleRefundSubmit} className="space-y-3 border-t border-[#E8EAF0] pt-3">
                      {payment.gateway === 'razorpay' && !razorpayConfigured && (
                        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>
                            Razorpay keys are currently pending in <code>server/.env</code>. Real Razorpay gateway refunds are blocked until configured.
                          </span>
                        </div>
                      )}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-semibold">Refund Amount (INR) *</label>
                          <input
                            type="number"
                            required
                            min="1"
                            max={remainingRefundable}
                            value={refundAmount}
                            onChange={(e) => setRefundAmount(e.target.value)}
                            className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 outline-none focus:border-[#F97316]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-semibold">Refund Reason *</label>
                          <input
                            required
                            value={refundReason}
                            onChange={(e) => setRefundReason(e.target.value)}
                            placeholder="Customer cancellation / defect"
                            className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 outline-none focus:border-[#F97316]"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={Boolean(busyAction)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#080D1B] px-4 py-2 font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                        >
                          {busyAction === 'refund' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          <span>Confirm Refund</span>
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* Void Manual Payment Section */}
              {isManual && payment.status !== 'voided' && (
                <section className="rounded-xl border border-red-200 bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-red-700">Void Manual Entry</p>
                      <p className="text-[11px] text-[#718096]">
                        Marks incorrect manual entry as voided while preserving audit logs.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVoidOpen((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      <span>{voidOpen ? 'Cancel' : 'Void Entry'}</span>
                    </button>
                  </div>

                  {voidOpen && (
                    <form onSubmit={handleVoidSubmit} className="space-y-2.5 border-t border-red-100 pt-3">
                      <input
                        required
                        value={voidReason}
                        onChange={(e) => setVoidReason(e.target.value)}
                        placeholder="Mandatory void reason for audit log..."
                        className="w-full rounded-lg border border-red-200 px-3 py-2 outline-none focus:border-red-500"
                      />
                      <button
                        type="submit"
                        disabled={Boolean(busyAction)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {busyAction === 'void' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        <span>Confirm Void Entry</span>
                      </button>
                    </form>
                  )}
                </section>
              )}

              {/* Activity Timeline */}
              <section className="rounded-xl border border-[#E8EAF0] bg-white p-5 shadow-2xs">
                <h3 className="mb-3 font-bold uppercase tracking-wider text-[#171923]">
                  Activity Timeline ({timeline.length || 1})
                </h3>
                <ol className="space-y-3 border-l-2 border-[#E8EAF0] pl-4">
                  {(timeline.length
                    ? [...timeline].reverse()
                    : [
                        {
                          action: 'payment_recorded',
                          actorEmail: 'system',
                          note: `Transaction created (${payment.status})`,
                          timestamp: payment.createdAt,
                        },
                      ]
                  ).map((ev, idx) => (
                    <li key={idx} className="relative">
                      <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#F97316]" />
                      <p className="font-semibold text-[#171923]">
                        {String(ev.action || '').replace(/_/g, ' ').toUpperCase()}
                      </p>
                      {ev.note && <p className="text-[#718096]">{ev.note}</p>}
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {ev.actorEmail || 'system'} ·{' '}
                        {ev.timestamp ? new Date(ev.timestamp).toLocaleString() : '—'}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
