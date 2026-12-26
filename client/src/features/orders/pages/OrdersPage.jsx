import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, CheckCircle2, Clock, MapPin, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import Button from '../../../components/ui/Button.jsx';
import CustomizedProductPreview from '../../customization/components/CustomizedProductPreview.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import PageLoader from '../../../components/common/PageLoader.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import { parseApiError } from '../../../utils/apiError.js';
import apiClient from '../../../services/apiClient.js';

const DELIVERY_STEPS = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'processing', label: 'Processing & Review' },
  { key: 'printing', label: 'Printing & QC' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

function getStepIndex(order) {
  const os = order.orderStatus;
  const ps = order.productionStatus;
  if (os === 'delivered' || ps === 'delivered') return 4;
  if (os === 'shipped' || ps === 'dispatched') return 3;
  if (os === 'printing' || os === 'quality_check' || ps === 'in_production' || ps === 'quality_check' || ps === 'ready_to_dispatch') return 2;
  if (os === 'processing' || os === 'artwork_review' || ps === 'design_review' || ps === 'approved') return 1;
  return 0;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [trackedOrderId, setTrackedOrderId] = useState(null);
  const [trackingLoadingId, setTrackingLoadingId] = useState(null);

  const loadOrders = useCallback(() => {
    setIsLoading(true);
    setError(null);
    apiClient
      .get('/orders/my-orders')
      .then((res) => {
        setOrders(res.data?.data?.items || []);
      })
      .catch((err) => {
        setError(parseApiError(err, 'Unable to load your orders from MongoDB.'));
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleToggleTrackOrder = async (orderId) => {
    if (trackedOrderId === orderId) {
      setTrackedOrderId(null);
      return;
    }

    setTrackedOrderId(orderId);
    setTrackingLoadingId(orderId);
    try {
      const res = await apiClient.get(`/orders/${orderId}`);
      const freshOrder = res.data?.data?.order;
      if (freshOrder?._id) {
        setOrders((prev) => prev.map((o) => (o._id === freshOrder._id ? freshOrder : o)));
      }
    } catch {
      // Keep already-loaded order details if single fetch fails
    } finally {
      setTrackingLoadingId(null);
    }
  };

  if (isLoading) {
    return <PageLoader label="Loading your orders..." />;
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
            ORDER HISTORY &amp; TRACKING
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            My Orders ({orders.length})
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Button type="button" variant="secondary" size="sm" onClick={loadOrders}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </Button>
          <Link
            to="/cart"
            className="border border-neutral-300 px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-black hover:border-black"
          >
            Back to Bag
          </Link>
        </div>
      </div>

      {error ? (
        <div className="mt-8">
          <ApiErrorBanner error={error} onRetry={loadOrders} />
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 border border-neutral-200 bg-neutral-50 px-6 py-14 text-center">
          <Package className="mx-auto h-10 w-10 text-neutral-400" />
          <h2 className="mt-4 text-lg font-semibold text-black">No Orders Yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">
            You have not placed any orders yet. Once you complete checkout, your orders and delivery progress will appear here.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block bg-black px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white"
          >
            Browse Shop
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((order) => {
            const isTrackingOpen = trackedOrderId === order._id;
            const isCancelled = order.orderStatus === 'cancelled' || order.orderStatus === 'refunded';
            const currentStep = getStepIndex(order);

            return (
              <article key={order._id} className="border border-neutral-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-neutral-500">Order Number</p>
                      <p className="font-semibold text-black">{order.orderNumber}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-neutral-500">Order Date</p>
                      <p className="text-neutral-800">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-neutral-500">Total</p>
                      <p className="font-semibold text-black">{formatCurrency(order.total)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-neutral-500">Status</p>
                      <p className="font-medium uppercase text-black">{order.orderStatus}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleTrackOrder(order._id)}
                    className="inline-flex items-center gap-2 border border-black bg-white px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-black transition-colors hover:bg-black hover:text-white"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    <span>Track Order</span>
                    {isTrackingOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="divide-y divide-neutral-100 px-5 py-4">
                  {(order.items || []).map((item, idx) => (
                    <div key={item._id || idx} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-14 shrink-0 overflow-hidden border border-neutral-200 bg-neutral-100">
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
                            className="relative h-full w-full overflow-hidden bg-neutral-100"
                          />
                        </div>
                        <div className="text-xs">
                          <p className="font-semibold text-black">
                            {item.productSnapshot?.name || 'Product'}
                          </p>
                          <p className="mt-0.5 text-neutral-600">
                            Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                          </p>
                          {item.customizationSnapshot?.originalFilename && (
                            <p className="mt-0.5 text-neutral-700">
                              Custom File: {item.customizationSnapshot.originalFilename} ({item.customizationSnapshot.placement || 'Front Center'})
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-black">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {isTrackingOpen && (
                  <div className="border-t border-neutral-200 bg-neutral-50/70 px-5 py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                        Order &amp; Delivery Progress
                      </h3>
                      <span className="text-[11px] text-neutral-500">
                        {trackingLoadingId === order._id
                          ? 'Refreshing live status...'
                          : `Updated ${order.updatedAt ? new Date(order.updatedAt).toLocaleString() : ''}`}
                      </span>
                    </div>

                    {isCancelled ? (
                      <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium uppercase tracking-wider text-red-800">
                        Order Status: {order.orderStatus}
                      </div>
                    ) : (
                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5">
                        {DELIVERY_STEPS.map((step, idx) => {
                          const completed = idx <= currentStep;
                          const current = idx === currentStep;
                          return (
                            <div
                              key={step.key}
                              className={`border p-3 text-xs ${
                                current
                                  ? 'border-black bg-black text-white'
                                  : completed
                                    ? 'border-black bg-white text-black'
                                    : 'border-neutral-200 bg-white text-neutral-400'
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                {completed ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                ) : (
                                  <Clock className="h-3.5 w-3.5 shrink-0" />
                                )}
                                <span className="font-semibold uppercase tracking-wider text-[10px]">
                                  Step {idx + 1}
                                </span>
                              </div>
                              <p className="mt-1.5 font-medium">{step.label}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-neutral-200 pt-4 text-xs sm:grid-cols-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                          Order &amp; Print Status
                        </p>
                        <p className="mt-1 text-black">
                          Order: <span className="uppercase font-medium">{order.orderStatus}</span>
                        </p>
                        <p className="text-neutral-600">
                          Production: <span className="uppercase">{order.productionStatus || 'pending'}</span>
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                          Payment Details
                        </p>
                        <p className="mt-1 text-black uppercase">
                          {order.paymentMethod} · {order.paymentStatus}
                        </p>
                        <p className="text-neutral-500">Order ID: {order._id}</p>
                      </div>
                      <div>
                        <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                          <MapPin className="h-3 w-3" />
                          Delivery Address
                        </p>
                        {order.shippingAddress ? (
                          <p className="mt-1 text-neutral-700">
                            {order.shippingAddress.fullName}, {order.shippingAddress.houseNumber},{' '}
                            {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                            {order.shippingAddress.state} — {order.shippingAddress.pinCode}
                          </p>
                        ) : (
                          <p className="mt-1 text-neutral-500">—</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
