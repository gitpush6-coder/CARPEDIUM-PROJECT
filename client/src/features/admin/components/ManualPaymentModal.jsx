import { useState, useEffect } from 'react';
import { X, Plus, Loader2 } from 'lucide-react';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

export default function ManualPaymentModal({
  isOpen,
  orders = [],
  prefillOrder = null,
  onClose,
  onSaved,
}) {
  const [orderId, setOrderId] = useState('');
  const [gateway, setGateway] = useState('cod');
  const [amount, setAmount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [evidenceReference, setEvidenceReference] = useState('');
  const [status, setStatus] = useState('captured');
  const [reconciliationStatus, setReconciliationStatus] = useState('reconciled');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const selectableOrders = orders.filter(
    (o) => o.orderStatus !== 'cancelled' && o.paymentStatus !== 'paid'
  );

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSaving(false);
    const chosen = prefillOrder || selectableOrders[0] || null;
    setOrderId(chosen?._id || '');
    setGateway(chosen?.paymentMethod === 'razorpay' ? 'razorpay' : 'cod');
    setAmount(chosen?.total != null ? String(chosen.total) : '');
    setTransactionId('');
    setEvidenceReference('');
    setStatus('captured');
    setReconciliationStatus('reconciled');
    setAdminNotes('');
  }, [isOpen, prefillOrder]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleOrderSelect = (nextOrderId) => {
    setOrderId(nextOrderId);
    const ord = orders.find((o) => o._id === nextOrderId);
    if (ord) {
      setAmount(String(ord.total ?? ''));
      setGateway(ord.paymentMethod === 'razorpay' ? 'razorpay' : 'cod');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!orderId) return setError('Please link this payment to an existing order.');
    if (!Number(amount) || Number(amount) <= 0) return setError('Enter a valid amount (> 0).');
    if (status === 'captured' && !String(evidenceReference || transactionId).trim()) {
      return setError(
        'Provide a cash receipt number, UTR, or reference ID to verify a captured collection.'
      );
    }

    setSaving(true);
    try {
      const res = await apiClient.post('/admin/payments', {
        orderId,
        gateway,
        amount: Number(amount),
        transactionId: transactionId.trim(),
        evidenceReference: evidenceReference.trim(),
        status,
        reconciliationStatus,
        adminNotes: adminNotes.trim(),
      });
      onSaved?.(res.data?.data?.payment);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to record manual payment');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#080D1B]/60 backdrop-blur-[1px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add Manual Payment"
        className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E8EAF0] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E8EAF0] px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F97316]">
              MANUAL COLLECTION ENTRY
            </p>
            <h2 className="mt-0.5 text-base font-bold text-[#171923]">Add Manual Payment</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#718096] hover:bg-slate-100 hover:text-[#171923]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-xs text-[#171923]">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block font-semibold">Link to Existing Order *</label>
            <select
              required
              value={orderId}
              onChange={(e) => handleOrderSelect(e.target.value)}
              className="w-full rounded-lg border border-[#E8EAF0] bg-[#F5F6FA] px-3 py-2 text-xs outline-none focus:border-[#F97316] focus:bg-white"
            >
              <option value="">Select unpaid order...</option>
              {(selectableOrders.length ? selectableOrders : orders.filter((o) => o.orderStatus !== 'cancelled')).map(
                (o) => (
                  <option key={o._id} value={o._id}>
                    {o.orderNumber} — {o.user?.name || o.user?.email || 'Customer'} (
                    {formatCurrency(o.total)} · {o.paymentMethod.toUpperCase()} {o.paymentStatus})
                  </option>
                )
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Payment Method *</label>
              <select
                value={gateway}
                onChange={(e) => setGateway(e.target.value)}
                className="w-full rounded-lg border border-[#E8EAF0] bg-white px-3 py-2 text-xs outline-none focus:border-[#F97316]"
              >
                <option value="cod">COD / Direct Cash / UPI Slip</option>
                <option value="razorpay">Razorpay Reference</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold">Amount (INR) *</label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 text-xs font-semibold outline-none focus:border-[#F97316]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Transaction / Receipt ID *</label>
              <input
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g. COD-RCPT-4821 or UTR..."
                className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 font-mono text-xs outline-none focus:border-[#F97316]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Evidence / Slip Reference *</label>
              <input
                value={evidenceReference}
                onChange={(e) => setEvidenceReference(e.target.value)}
                placeholder="Required for captured collection"
                className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Payment Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-[#E8EAF0] bg-white px-3 py-2 text-xs outline-none focus:border-[#F97316]"
              >
                <option value="captured">Captured (Verified Received)</option>
                <option value="created">Created (Pending Confirmation)</option>
                <option value="failed">Failed</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold">Reconciliation Status</label>
              <select
                value={reconciliationStatus}
                onChange={(e) => setReconciliationStatus(e.target.value)}
                className="w-full rounded-lg border border-[#E8EAF0] bg-white px-3 py-2 text-xs outline-none focus:border-[#F97316]"
              >
                <option value="reconciled">Reconciled</option>
                <option value="unreconciled">Unreconciled</option>
                <option value="disputed">Disputed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold">Admin Reconciliation Notes</label>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Optional courier COD settlement or bank deposit note..."
              className="w-full rounded-lg border border-[#E8EAF0] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E8EAF0] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E8EAF0] px-4 py-2 font-semibold text-[#718096] hover:text-[#171923]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-5 py-2 font-semibold text-white shadow-xs hover:bg-orange-600 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              <span>Save Payment Record</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
