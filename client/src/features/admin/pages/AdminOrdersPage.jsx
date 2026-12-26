import { useState, useEffect, useCallback } from 'react';
import { Eye, ShoppingCart } from 'lucide-react';
import CustomizedProductPreview from '../../customization/components/CustomizedProductPreview.jsx';
import DesignDownloadButton from '../../customization/components/DesignDownloadButton.jsx';
import { AdminPageHeader, AdminCard, AdminStatusBadge, AdminEmptyState } from '../components/AdminUI.jsx';
import Modal from '../../../components/ui/Modal.jsx';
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
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/orders')
      .then((res) => setOrders(res.data.data.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load orders'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (orderId, updates) => {
    setError('');
    try {
      const res = await apiClient.patch(`/admin/orders/${orderId}/status`, updates);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.data.order : o)));
      setStatusMsg('Order status updated in MongoDB');
      setTimeout(() => setStatusMsg(''), 3000);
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

  const visible = orders.filter((o) => filterStatus === 'all' || o.orderStatus === filterStatus);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="FULFILLMENT WORKFLOW"
        title="Orders"
        description="Manage live customer orders, payment states, and custom print production status."
        actions={
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-orange-500"
          >
            <option value="all">All Statuses ({orders.length})</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, ' ').toUpperCase()}
              </option>
            ))}
          </select>
        }
      />

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard title={`Customer Orders (${visible.length})`}>
        {!visible.length ? (
          <AdminEmptyState icon={ShoppingCart} title="No Orders Found" description="No orders match this filter in MongoDB carpe_diem.orders." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">Order #</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Total</th>
                  <th className="py-2.5 pr-3">Payment</th>
                  <th className="py-2.5 pr-3">Order Status</th>
                  <th className="py-2.5 pr-3">Production Status</th>
                  <th className="py-2.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-semibold text-slate-900">
                      <p>{order.orderNumber}</p>
                      <p className="text-[10px] font-normal text-slate-400">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ''}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-slate-600">{order.user?.email || 'Customer'}</td>
                    <td className="py-3 pr-3 font-semibold text-slate-900">{formatCurrency(order.total)}</td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold uppercase text-slate-500">{order.paymentMethod}</span>
                        <AdminStatusBadge status={order.paymentStatus} />
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleUpdate(order._id, { orderStatus: e.target.value })}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs uppercase outline-none focus:border-orange-500"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={order.productionStatus || 'pending'}
                        onChange={(e) => handleUpdate(order._id, { productionStatus: e.target.value })}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs uppercase outline-none focus:border-orange-500"
                      >
                        {PRODUCTION_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDetails(order._id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-orange-500 hover:text-orange-600"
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

      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : 'Order Details'}
      >
        {selectedOrder && (
          <div className="space-y-4 text-xs">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="font-semibold text-slate-900">
                {selectedOrder.shippingAddress?.fullName} ({selectedOrder.user?.email})
              </p>
              <p className="mt-1 text-slate-600">
                {selectedOrder.shippingAddress?.houseNumber}, {selectedOrder.shippingAddress?.street},{' '}
                {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} —{' '}
                {selectedOrder.shippingAddress?.pinCode}
              </p>
              <p className="mt-0.5 text-slate-500">Phone: {selectedOrder.shippingAddress?.phone}</p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold uppercase tracking-wider text-slate-500">Items</p>
              {(selectedOrder.items || []).map((item, idx) => (
                <div key={idx} className="flex items-start justify-between border-b border-slate-100 pb-2">
                  <div>
                    <CustomizedProductPreview
                      productImage={item.productSnapshot?.image}
                      productGallery={item.productSnapshot?.gallery}
                      productTitle={item.productSnapshot?.name}
                      productSlug={item.productSnapshot?.slug}
                      color={item.color}
                      placement={item.customizationSnapshot?.placement}
                      printableArea={item.customizationSnapshot?.printableArea}
                      elements={item.customizationSnapshot?.elements || []}
                      designId={item.customizationSnapshot?.designIds?.[0] || item.designReference?._id || item.designReference}
                      className="relative mb-2 h-28 w-20 overflow-hidden border border-slate-200 bg-white"
                    />
                    <p className="font-semibold text-slate-900">
                      {item.quantity} x {item.productSnapshot?.name} ({item.size} / {item.color})
                    </p>
                    {item.customizationSnapshot?.originalFilename && (
                      <p className="text-orange-600">
                        Design: {item.customizationSnapshot.originalFilename} ({item.customizationSnapshot.placement})
                      </p>
                    )}
                    {[...new Set([
                      ...(item.designReferences || []).map((design) => design?._id || design),
                      ...(item.customizationSnapshot?.designIds || []),
                      ...(item.customizationSnapshot?.elements || []).map((element) => element.designId),
                      item.designReference?._id || item.designReference,
                    ].filter(Boolean).map(String))].map((designId) => {
                      const layer = (item.customizationSnapshot?.elements || []).find(
                        (element) => String(element.designId || '') === designId
                      );
                      return (
                        <DesignDownloadButton
                          key={designId}
                          designId={designId}
                          filename={layer?.name || item.customizationSnapshot?.originalFilename || 'custom-design'}
                          admin
                        />
                      );
                    })}
                  </div>
                  <span className="font-semibold">{formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-sm font-bold text-slate-900">
              <span>Order Total</span>
              <span>{formatCurrency(selectedOrder.total)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
