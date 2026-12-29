import { useState, useEffect, useCallback } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  ShoppingBag,
  IndianRupee,
  TrendingUp,
  Clock,
  Pencil,
  Trash2,
  Power,
  Check,
  AlertTriangle,
  Loader2,
  Package,
} from 'lucide-react';
import { AdminStatusBadge } from './AdminUI.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

function formatAddressLines(addr) {
  if (!addr) return null;
  const line1 = [addr.houseNumber, addr.street].filter(Boolean).join(', ');
  const line2 = [addr.landmark].filter(Boolean).join('');
  const line3 = [addr.city, addr.state].filter(Boolean).join(', ');
  const pin = addr.pinCode ? `PIN ${addr.pinCode}` : '';
  const country = addr.country || 'India';
  return {
    fullName: addr.fullName,
    phone: addr.phone,
    line1,
    line2,
    line3: [line3, pin].filter(Boolean).join(' — '),
    country,
  };
}

function StatMiniCard({ label, value, icon: Icon, accent = false }) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-1 truncate text-base font-bold text-[#1F2937]">{value}</p>
        </div>
        {Icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              accent ? 'bg-[#F97316] text-white' : 'bg-orange-50 text-[#F97316]'
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
    </div>
  );
}

export default function CustomerProfileDrawer({
  customerId,
  onClose,
  onCustomerUpdated,
  onCustomerDeleted,
}) {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '' });
  const [savingEdit, setSavingEdit] = useState(false);

  // Status toggle & delete confirmation state
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadCustomer = useCallback(async () => {
    if (!customerId) return;
    setIsLoading(true);
    setError('');
    setConfirmDelete(false);
    setIsEditing(false);
    try {
      const res = await apiClient.get(`/admin/customers/${encodeURIComponent(customerId)}`);
      const data = res.data?.data || null;
      setProfile(data);
      if (data?.customer) {
        setEditForm({
          name: data.customer.name || '',
          email: data.customer.email || '',
          phone: data.customer.phone || '',
        });
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load customer profile from MongoDB');
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    loadCustomer();
  }, [loadCustomer]);

  useEffect(() => {
    if (!customerId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [customerId, onClose]);

  const showTempNotice = (msg) => {
    setActionMsg(msg);
    window.setTimeout(() => setActionMsg(''), 3200);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!customerId) return;
    setError('');
    setSavingEdit(true);
    try {
      const res = await apiClient.patch(`/admin/customers/${encodeURIComponent(customerId)}`, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
      });
      const updatedCustomer = res.data?.data?.customer;
      setProfile((prev) => (prev ? { ...prev, customer: updatedCustomer } : prev));
      setIsEditing(false);
      showTempNotice('Customer details updated in MongoDB');
      onCustomerUpdated?.(updatedCustomer);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update customer details');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!profile?.customer) return;
    setError('');
    setTogglingStatus(true);
    const nextActive = !profile.customer.isActive;
    try {
      const res = await apiClient.patch(
        `/admin/customers/${encodeURIComponent(customerId)}/status`,
        { isActive: nextActive }
      );
      const updatedUser = res.data?.data?.user;
      setProfile((prev) => (prev ? { ...prev, customer: updatedUser } : prev));
      showTempNotice(nextActive ? 'Customer account enabled' : 'Customer account disabled');
      onCustomerUpdated?.(updatedUser);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to change account status');
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!customerId) return;
    setError('');
    setDeleting(true);
    try {
      const res = await apiClient.delete(`/admin/customers/${encodeURIComponent(customerId)}`);
      onCustomerDeleted?.(customerId, res.data?.message || 'Customer deleted');
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete customer');
    } finally {
      setDeleting(false);
    }
  };

  if (!customerId) return null;

  const customer = profile?.customer;
  const stats = profile?.stats || {};
  const orders = profile?.orders || [];
  const shipping = formatAddressLines(profile?.shippingAddress);
  const billing = formatAddressLines(profile?.billingAddress);
  const initials = String(customer?.name || 'CD')
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0] || '')
    .join('')
    .toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#080D1B]/55 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Customer CRM Profile"
        className="relative z-10 flex h-full w-full flex-col border-l border-[#E5E7EB] bg-white shadow-2xl sm:max-w-2xl lg:max-w-3xl"
      >
        {/* Sticky Drawer Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-6 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F97316]">
              CUSTOMER CRM PROFILE
            </p>
            <h2 className="mt-0.5 truncate text-lg font-bold text-[#1F2937]">
              {customer?.name || 'Loading customer...'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {customer && (
              <button
                type="button"
                onClick={() => setIsEditing((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isEditing
                    ? 'border-[#F97316] bg-orange-50 text-[#F97316]'
                    : 'border-[#E5E7EB] bg-white text-[#1F2937] hover:border-[#F97316] hover:text-[#F97316]'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>{isEditing ? 'Cancel Edit' : 'Edit'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customer drawer"
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#1F2937]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Independent Scrolling Drawer Body */}
        <div className="flex-1 space-y-5 overflow-y-auto bg-[#F8F9FC] p-6">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
          {actionMsg && (
            <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">
              {actionMsg}
            </div>
          )}

          {isLoading ? (
            <div className="space-y-4">
              <div className="h-28 animate-pulse rounded-xl bg-white border border-[#E5E7EB]" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-20 animate-pulse rounded-xl bg-white border border-[#E5E7EB]" />
                ))}
              </div>
              <div className="h-44 animate-pulse rounded-xl bg-white border border-[#E5E7EB]" />
            </div>
          ) : customer ? (
            <>
              {/* 1. Customer Overview Card */}
              <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#080D1B] text-base font-bold text-white">
                      {initials}
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#1F2937]">{customer.name}</h3>
                        <AdminStatusBadge status={customer.isActive ? 'active' : 'disabled'} />
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {customer.email}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {customer.phone || 'No phone recorded'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          Joined{' '}
                          {customer.createdAt
                            ? new Date(customer.createdAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '—'}
                        </span>
                        <span className="font-mono text-slate-400">ID: {customer._id}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Inline Edit Customer Form */}
                {isEditing && (
                  <form
                    onSubmit={handleSaveEdit}
                    className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E5E7EB] pt-4 sm:grid-cols-3 text-xs"
                  >
                    <div>
                      <label className="mb-1 block font-semibold text-[#1F2937]">Full Name *</label>
                      <input
                        required
                        minLength={2}
                        value={editForm.name}
                        onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                        className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#1F2937]">Email *</label>
                      <input
                        type="email"
                        required
                        value={editForm.email}
                        onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                        className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#1F2937]">Phone</label>
                      <input
                        value={editForm.phone}
                        onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="Optional phone"
                        className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs outline-none focus:border-[#F97316]"
                      />
                    </div>
                    <div className="flex justify-end gap-2 sm:col-span-3">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="rounded-lg border border-[#E5E7EB] px-3.5 py-1.5 font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingEdit}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-1.5 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                      >
                        {savingEdit ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </form>
                )}
              </section>

              {/* 2. Statistics Cards */}
              <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatMiniCard label="Total Orders" value={stats.totalOrders ?? 0} icon={ShoppingBag} />
                <StatMiniCard
                  label="Total Spending"
                  value={formatCurrency(stats.totalSpending || 0)}
                  icon={IndianRupee}
                  accent
                />
                <StatMiniCard
                  label="Avg Order Value"
                  value={formatCurrency(stats.averageOrderValue || 0)}
                  icon={TrendingUp}
                />
                <StatMiniCard
                  label="Last Order Date"
                  value={
                    stats.lastOrderDate
                      ? new Date(stats.lastOrderDate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'No orders'
                  }
                  icon={Clock}
                />
              </section>

              {/* 3. Customer Information (Personal Details, Shipping Address, Billing Address) */}
              <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 text-xs shadow-2xs">
                  <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <User className="h-3.5 w-3.5 text-[#F97316]" />
                    <span>Personal Details</span>
                  </div>
                  <dl className="space-y-1.5">
                    <div>
                      <dt className="text-[10px] uppercase text-slate-400">Name</dt>
                      <dd className="font-semibold text-[#1F2937]">{customer.name}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-slate-400">Email</dt>
                      <dd className="break-all text-slate-700">{customer.email}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-slate-400">Phone</dt>
                      <dd className="text-slate-700">{customer.phone || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-slate-400">Verified</dt>
                      <dd className="font-medium text-slate-700">
                        {customer.isEmailVerified ? 'Email Verified' : 'Unverified'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 text-xs shadow-2xs">
                  <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
                    <span>Shipping Address</span>
                  </div>
                  {shipping ? (
                    <div className="space-y-1 leading-relaxed text-slate-600">
                      <p className="font-semibold text-[#1F2937]">{shipping.fullName}</p>
                      <p>{shipping.line1}</p>
                      {shipping.line2 && <p>{shipping.line2}</p>}
                      <p>{shipping.line3}</p>
                      <p>{shipping.country}</p>
                      {shipping.phone && <p className="pt-0.5 text-slate-500">Ph: {shipping.phone}</p>}
                    </div>
                  ) : (
                    <p className="text-slate-500">No shipping address saved or ordered yet.</p>
                  )}
                </div>

                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 text-xs shadow-2xs">
                  <div className="mb-2.5 flex items-center justify-between gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
                      <span>Billing Address</span>
                    </span>
                    {profile?.billingAddress?.sameAsShipping && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium text-slate-500">
                        Same as shipping
                      </span>
                    )}
                  </div>
                  {billing ? (
                    <div className="space-y-1 leading-relaxed text-slate-600">
                      <p className="font-semibold text-[#1F2937]">{billing.fullName}</p>
                      <p>{billing.line1}</p>
                      {billing.line2 && <p>{billing.line2}</p>}
                      <p>{billing.line3}</p>
                      <p>{billing.country}</p>
                    </div>
                  ) : (
                    <p className="text-slate-500">No billing address available yet.</p>
                  )}
                </div>
              </section>

              {/* 4. Order History (Purchased Products & Thumbnails) */}
              <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F2937]">
                      Order History ({orders.length})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Live orders and purchased line items from carpe_diem.orders
                    </p>
                  </div>
                </div>

                {!orders.length ? (
                  <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F8F9FC] px-4 py-8 text-center text-xs text-slate-500">
                    <Package className="mx-auto mb-2 h-7 w-7 text-slate-400" />
                    This customer has not placed any orders yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <article
                        key={order._id}
                        className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8F9FC]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-white px-4 py-3 text-xs">
                          <div>
                            <p className="font-bold text-[#1F2937]">{order.orderNumber}</p>
                            <p className="text-[11px] text-slate-500">
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })
                                : '—'}{' '}
                              · <span className="uppercase">{order.paymentMethod}</span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <AdminStatusBadge status={order.paymentStatus} />
                            <AdminStatusBadge status={order.orderStatus} />
                            <span className="ml-1 text-sm font-bold text-[#1F2937]">
                              {formatCurrency(order.total)}
                            </span>
                          </div>
                        </div>

                        <div className="divide-y divide-[#E5E7EB] px-4 py-2">
                          {(order.items || []).map((item, idx) => (
                            <div
                              key={item._id || idx}
                              className="flex items-center justify-between gap-3 py-2.5 text-xs"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
                                  <ImageWithFallback
                                    src={
                                      item.productSnapshot?.image ||
                                      item.productSnapshot?.gallery?.[0] ||
                                      '/images/product-tee-black.svg'
                                    }
                                    alt={item.productSnapshot?.name || 'Product'}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-[#1F2937]">
                                    {item.productSnapshot?.name || 'Catalog Product'}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    SKU: {item.productSnapshot?.SKU || '—'} · {item.size} /{' '}
                                    {item.color} · Qty {item.quantity}
                                  </p>
                                  {item.customizationSnapshot?.originalFilename && (
                                    <p className="text-[10px] font-medium text-[#F97316]">
                                      Custom Print: {item.customizationSnapshot.originalFilename}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <span className="shrink-0 font-semibold text-[#1F2937]">
                                {formatCurrency(Number(item.unitPrice || 0) * Number(item.quantity || 1))}
                              </span>
                            </div>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* Safe Delete Confirmation Callout */}
              {confirmDelete && (
                <section className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div className="space-y-2">
                      <p className="font-bold text-red-800">
                        Delete customer account “{customer.name}”?
                      </p>
                      <p className="text-red-700">
                        This removes the customer login record ({customer._id}). All{' '}
                        <strong>{orders.length}</strong> associated order record(s) in{' '}
                        <code>carpe_diem.orders</code> will remain completely preserved.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={handleDeleteCustomer}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {deleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          <span>Confirm Delete</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="rounded-lg border border-red-200 bg-white px-3.5 py-1.5 font-semibold text-red-700"
                        >
                          Keep Account
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </>
          ) : null}
        </div>

        {/* Sticky Footer Admin Actions */}
        {customer && !isLoading && (
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[#E5E7EB] bg-white px-6 py-4 text-xs">
            <button
              type="button"
              onClick={() => setConfirmDelete((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Customer</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={togglingStatus}
                onClick={handleToggleStatus}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 font-semibold transition-colors ${
                  customer.isActive
                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                {togglingStatus ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Power className="h-3.5 w-3.5" />
                )}
                <span>{customer.isActive ? 'Disable Account' : 'Enable Account'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[#080D1B] px-4 py-2 font-semibold text-white hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
