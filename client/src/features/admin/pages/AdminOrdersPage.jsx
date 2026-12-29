import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Eye,
  ShoppingCart,
  Clock,
  CheckCircle2,
  CreditCard,
  Search,
} from 'lucide-react';
import CustomizedProductPreview from '../../customization/components/CustomizedProductPreview.jsx';
import DesignDownloadButton from '../../customization/components/DesignDownloadButton.jsx';
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminStatusBadge,
  AdminEmptyState,
} from '../components/AdminUI.jsx';
import { AdminDetailModal } from '../components/AdminDrawerModal.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'artwork_review',
  'printing',
  'quality_check',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

const PRODUCTION_STATUSES = [
  'pending',
  'design_review',
  'approved',
  'in_production',
  'quality_check',
  'ready_to_dispatch',
  'dispatched',
  'delivered',
  'cancelled',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    setIsLoading(true);
    setError('');
    apiClient
      .get('/admin/orders')
      .then((res) => setOrders(res.data?.data?.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load orders'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (orderId, updates) => {
    setError('');
    try {
      const res = await apiClient.patch(`/admin/orders/${orderId}/status`, updates);
      const updated = res.data.data.order;
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, ...updated } : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, ...updated } : prev));
      }
      setStatusMsg('Order status updated in MongoDB Atlas');
      window.setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update order');
    }
  };

  const openDetails = async (orderId) => {
    try {
      const res = await apiClient.get(`/admin/orders/${orderId}`);
      setSelectedOrder(res.data.data.order);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load order details');
    }
  };

  const overview = useMemo(() => {
    let active = 0;
    let delivered = 0;
    let paid = 0;
    for (const o of orders) {
      if (o.orderStatus === 'delivered') delivered += 1;
      else if (o.orderStatus !== 'cancelled' && o.orderStatus !== 'refunded') active += 1;
      if (o.paymentStatus === 'paid') paid += 1;
    }
    return { total: orders.length, active, delivered, paid };
  }, [orders]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (
        q &&
        !o.orderNumber?.toLowerCase().includes(q) &&
        !o.user?.email?.toLowerCase().includes(q) &&
        !o.user?.name?.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (filterStatus !== 'all' && o.orderStatus !== filterStatus) return false;
      if (filterPayment !== 'all' && o.paymentStatus !== filterPayment) return false;
      return true;
    });
  }, [orders, search, filterStatus, filterPayment]);

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="FULFILLMENT WORKFLOW"
        title="Orders"
        description="Track customer orders, payment verification, and custom print production pipelines."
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

      {/* Order Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Total Orders"
          value={overview.total}
          hint="Stored in MongoDB orders"
          icon={ShoppingCart}
          accent
        />
        <AdminStatCard
          label="Active Fulfillment"
          value={overview.active}
          hint="Pending, printing & in transit"
          icon={Clock}
        />
        <AdminStatCard
          label="Delivered Orders"
          value={overview.delivered}
          hint="Completed deliveries"
          icon={CheckCircle2}
        />
        <AdminStatCard
          label="Paid Orders"
          value={overview.paid}
          hint="Confirmed payment"
          icon={CreditCard}
        />
      </div>

      <AdminCard
        title={`Customer Orders (${visible.length})`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-52">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Order # or email..."
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#F97316] focus:bg-white"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              aria-label="Filter by order status"
              className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1F2937] outline-none focus:border-[#F97316]"
            >
              <option value="all">All Order Statuses</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st.replace(/_/g, ' ').toUpperCase()}
                </option>
              ))}
            </select>
            <select
              value={filterPayment}
              onChange={(e) => setFilterPayment(e.target.value)}
              aria-label="Filter by payment status"
              className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1F2937] outline-none focus:border-[#F97316]"
            >
              <option value="all">All Payment States</option>
              {['pending', 'paid', 'failed', 'refunded'].map((st) => (
                <option key={st} value={st}>
                  {st.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-[#F8F9FC]" />
            ))}
          </div>
        ) : !visible.length ? (
          <AdminEmptyState
            icon={ShoppingCart}
            title="No Orders Found"
            description="No orders match the current status or search filters."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F8F9FC] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Production Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {visible.map((order) => (
                  <tr key={order._id} className="hover:bg-[#F8F9FC]">
                    <td className="px-4 py-3 font-semibold text-[#1F2937]">
                      <p>{order.orderNumber}</p>
                      <p className="text-[10px] font-normal text-slate-400">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#1F2937]">{order.user?.name || 'Customer'}</p>
                      <p className="text-[11px] text-slate-500">{order.user?.email || '—'}</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#1F2937]">{formatCurrency(order.total)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1">
                        <span className="text-[10px] font-semibold uppercase text-slate-500">
                          {order.paymentMethod}
                        </span>
                        <AdminStatusBadge status={order.paymentStatus} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleUpdate(order._id, { orderStatus: e.target.value })}
                        className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs uppercase outline-none focus:border-[#F97316]"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.productionStatus || 'pending'}
                        onChange={(e) => handleUpdate(order._id, { productionStatus: e.target.value })}
                        className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs uppercase outline-none focus:border-[#F97316]"
                      >
                        {PRODUCTION_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDetails(order._id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#1F2937] transition-colors hover:border-[#F97316] hover:text-[#F97316]"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <AdminDetailModal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : 'Order Details'}
        subtitle={
          selectedOrder?.createdAt
            ? `Placed on ${new Date(selectedOrder.createdAt).toLocaleString()}`
            : ''
        }
        badge={selectedOrder && <AdminStatusBadge status={selectedOrder.orderStatus} />}
      >
        {selectedOrder && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5E7EB] bg-[#F8F9FC] p-4 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Customer & Shipping
                </p>
                <p className="mt-1 font-semibold text-[#1F2937]">
                  {selectedOrder.shippingAddress?.fullName || selectedOrder.user?.name}
                </p>
                <p className="text-slate-600">{selectedOrder.user?.email}</p>
                <p className="mt-1 text-slate-600">
                  {selectedOrder.shippingAddress?.houseNumber}, {selectedOrder.shippingAddress?.street},{' '}
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} —{' '}
                  {selectedOrder.shippingAddress?.pinCode}
                </p>
                <p className="mt-0.5 text-slate-500">Phone: {selectedOrder.shippingAddress?.phone}</p>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Payment & Production
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-white px-2 py-0.5 font-semibold uppercase text-slate-700 border border-[#E5E7EB]">
                    {selectedOrder.paymentMethod}
                  </span>
                  <AdminStatusBadge status={selectedOrder.paymentStatus} />
                  <AdminStatusBadge status={selectedOrder.productionStatus || 'pending'} />
                </div>
                <p className="text-slate-600">
                  Subtotal: {formatCurrency(selectedOrder.subtotal ?? selectedOrder.total)} · Shipping:{' '}
                  {formatCurrency(selectedOrder.shippingFee ?? 0)}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="font-bold uppercase tracking-wider text-slate-500">
                Line Items ({selectedOrder.items?.length || 0})
              </p>
              {(selectedOrder.items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#E5E7EB] p-3.5"
                >
                  <div className="flex items-start gap-3">
                    <CustomizedProductPreview
                      productImage={item.productSnapshot?.image}
                      productGallery={item.productSnapshot?.gallery}
                      productTitle={item.productSnapshot?.name}
                      productSlug={item.productSnapshot?.slug}
                      color={item.color}
                      placement={item.customizationSnapshot?.placement}
                      printableArea={item.customizationSnapshot?.printableArea}
                      elements={item.customizationSnapshot?.elements || []}
                      designId={
                        item.customizationSnapshot?.designIds?.[0] ||
                        item.designReference?._id ||
                        item.designReference
                      }
                      className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-white"
                    />
                    <div className="space-y-1">
                      <p className="font-semibold text-[#1F2937]">
                        {item.quantity} × {item.productSnapshot?.name}
                      </p>
                      <p className="text-slate-500">
                        Size: {item.size} · Color: {item.color}
                      </p>
                      {item.customizationSnapshot?.originalFilename && (
                        <p className="font-medium text-[#F97316]">
                          Design: {item.customizationSnapshot.originalFilename} (
                          {item.customizationSnapshot.placement})
                        </p>
                      )}
                      {[
                        ...new Set(
                          [
                            ...(item.designReferences || []).map((d) => d?._id || d),
                            ...(item.customizationSnapshot?.designIds || []),
                            ...(item.customizationSnapshot?.elements || []).map((el) => el.designId),
                            item.designReference?._id || item.designReference,
                          ]
                            .filter(Boolean)
                            .map(String)
                        ),
                      ].map((designId) => {
                        const layer = (item.customizationSnapshot?.elements || []).find(
                          (el) => String(el.designId || '') === designId
                        );
                        return (
                          <DesignDownloadButton
                            key={designId}
                            designId={designId}
                            filename={
                              layer?.name || item.customizationSnapshot?.originalFilename || 'custom-design'
                            }
                            admin
                          />
                        );
                      })}
                    </div>
                  </div>
                  <span className="font-bold text-[#1F2937]">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-sm font-bold text-[#1F2937]">
              <span>Order Total</span>
              <span>{formatCurrency(selectedOrder.total)}</span>
            </div>
          </div>
        )}
      </AdminDetailModal>
    </div>
  );
}
