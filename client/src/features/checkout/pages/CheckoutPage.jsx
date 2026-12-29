import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, ShieldCheck, Trash2, Smartphone, CreditCard, MessageCircle } from 'lucide-react';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import RazorpayPaymentModal from '../components/RazorpayPaymentModal.jsx';
import CustomizedProductPreview from '../../customization/components/CustomizedProductPreview.jsx';
import { buildWhatsAppOrderUrl } from '../utils/whatsappOrderLink.js';
import {
  selectCartItems,
  selectCartSubtotal,
  selectCartSummary,
  fetchCart,
  clearCart,
} from '../../../store/slices/cartSlice.js';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const serverSummary = useSelector(selectCartSummary);
  const couponCode = useSelector((state) => state.cart.couponCode);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddress, setShowNewAddress] = useState(false);

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    pinCode: '',
    houseNumber: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    country: 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [modalInitialMethod, setModalInitialMethod] = useState('upi');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [whatsappNotice, setWhatsappNotice] = useState(null);
  const [whatsappOrderUrl, setWhatsappOrderUrl] = useState('');

  const syncCartWithServer = useCallback(async () => {
    const serverCartRes = await apiClient.get('/cart');
    let serverItems = serverCartRes.data?.data?.items || [];

    if (serverItems.length === 0 && items.length > 0) {
      for (const item of items) {
        let resolvedId = item.productId;
        if (!/^[0-9a-fA-F]{24}$/.test(String(resolvedId || '')) && item.slug) {
          const prodRes = await apiClient.get(`/products/${encodeURIComponent(item.slug)}`);
          resolvedId = prodRes.data?.data?.product?._id;
        }
        if (/^[0-9a-fA-F]{24}$/.test(String(resolvedId || ''))) {
          try {
            await apiClient.post('/cart/items', {
              productId: resolvedId,
              size: item.size || 'M',
              color: item.color || 'Jet Black',
              quantity: item.quantity || 1,
              designId: item.customization?.designId || null,
              customization: item.customization || null,
            });
          } catch {
            // If an old session designId caused 403, retry preserving customization snapshot
            await apiClient.post('/cart/items', {
              productId: resolvedId,
              size: item.size || 'M',
              color: item.color || 'Jet Black',
              quantity: item.quantity || 1,
              designId: null,
              customization: item.customization || null,
            });
          }
        }
      }
      if (couponCode) {
        await apiClient.post('/cart/coupon', { code: couponCode }).catch(() => {});
      }
      const refreshedRes = await apiClient.get('/cart');
      serverItems = refreshedRes.data?.data?.items || [];
    }

    await dispatch(fetchCart());
    return serverItems;
  }, [items, couponCode, dispatch]);

  useEffect(() => {
    apiClient
      .get('/addresses')
      .then((res) => {
        const list = res.data?.data?.items || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def._id);
        } else {
          setShowNewAddress(true);
        }
      })
      .catch(() => setShowNewAddress(true));

    apiClient
      .get('/payments/status')
      .then((res) => {
        const isConfigured = Boolean(res.data?.data?.razorpayConfigured);
        setRazorpayConfigured(isConfigured);
        if (isConfigured) setPaymentMethod('razorpay');
      })
      .catch(() => {});

    syncCartWithServer().catch(() => {});
  }, [syncCartWithServer]);

  const discountAmount = serverSummary?.discount ?? 0;
  const taxableBase = Math.max(0, subtotal - discountAmount);
  const shippingAmount = serverSummary?.shipping ?? (taxableBase >= 2500 || subtotal === 0 ? 0 : 99);
  const taxAmount = serverSummary?.tax ?? Math.round(taxableBase * 0.12);
  const total = serverSummary?.total ?? taxableBase + shippingAmount + taxAmount;

  const validateAddressSelection = () => {
    if (!showNewAddress && selectedAddressId) {
      return true;
    }
    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !/^\d{6}$/.test(String(form.pinCode || '').trim()) ||
      !form.houseNumber.trim() ||
      !form.street.trim() ||
      !form.city.trim() ||
      !form.state.trim()
    ) {
      setError('Please select a saved delivery address or complete all required address fields (including 6-digit PIN code).');
      return false;
    }
    return true;
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiClient.post('/addresses', {
        ...form,
        isDefault: addresses.length === 0,
      });
      const created = res.data.data.address;
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddressId(created._id);
      setShowNewAddress(false);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save address');
    }
  };

  const handleDeleteAddress = async (id) => {
    setError('');
    try {
      await apiClient.delete(`/addresses/${id}`);
      const next = addresses.filter((a) => a._id !== id);
      setAddresses(next);
      if (selectedAddressId === id) {
        setSelectedAddressId(next[0]?._id || '');
        if (next.length === 0) setShowNewAddress(true);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete address');
    }
  };

  const handleOpenUpiModal = (method = 'upi') => {
    setError('');
    if (!validateAddressSelection()) return;
    setModalInitialMethod(method);
    setShowPaymentModal(true);
  };

  const getSelectedShippingAddress = () => {
    if (!showNewAddress && selectedAddressId) {
      return addresses.find((a) => a._id === selectedAddressId) || form;
    }
    return form;
  };

  const openWhatsAppTab = (preOpenedWindow, waUrl) => {
    if (!waUrl) return;
    if (preOpenedWindow && !preOpenedWindow.closed) {
      preOpenedWindow.opener = null;
      preOpenedWindow.location.href = waUrl;
      return;
    }
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handlePlaceOrder = async (chosenMethod = paymentMethod) => {
    if (submitting) return;
    setError('');
    if (!validateAddressSelection()) return;

    if (chosenMethod === 'razorpay' && !razorpayConfigured) {
      setModalInitialMethod('upi');
      setShowPaymentModal(true);
      return;
    }

    // Open synchronously inside the click gesture so browsers allow redirecting to wa.me once the order saves.
    const waPopup = chosenMethod !== 'razorpay' ? window.open('', '_blank') : null;

    setSubmitting(true);
    try {
      const serverItems = await syncCartWithServer();
      if (!serverItems || serverItems.length === 0) {
        if (waPopup && !waPopup.closed) waPopup.close();
        setError('Your shopping bag is empty in MongoDB. Please add a product before placing an order.');
        setSubmitting(false);
        return;
      }

      const payload =
        !showNewAddress && selectedAddressId
          ? { addressId: selectedAddressId, paymentMethod: chosenMethod, couponCode }
          : { shippingAddress: form, paymentMethod: chosenMethod, couponCode };

      const orderRes = await apiClient.post('/orders', {
        ...payload,
        idempotencyKey: `web_${user?._id}_${Date.now()}`,
      });
      const createdOrder = orderRes.data?.data?.order;
      if (!orderRes.data?.success || !createdOrder?._id) {
        throw new Error('Order could not be confirmed by server');
      }

      if (chosenMethod === 'razorpay') {
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded || !window.Razorpay) {
          setShowPaymentModal(false);
          setError(
            `Order ${createdOrder.orderNumber} (ID: ${createdOrder._id}) was saved to MongoDB, but Razorpay Checkout SDK failed to load.`
          );
          setSubmitting(false);
          return;
        }

        const payRes = await apiClient.post('/payments/create-order', {
          orderId: createdOrder._id,
        });
        const { keyId, gatewayOrderId, amount, currency } = payRes.data.data;

        const rzp = new window.Razorpay({
          key: keyId,
          amount,
          currency,
          name: 'CARPE DIEM',
          description: `Order ${createdOrder.orderNumber}`,
          order_id: gatewayOrderId,
          prefill: {
            name: createdOrder.shippingAddress?.fullName || user?.name || '',
            email: user?.email || '',
            contact: createdOrder.shippingAddress?.phone || user?.phone || '',
          },
          handler: async (response) => {
            try {
              const verifyRes = await apiClient.post('/payments/verify', {
                orderId: createdOrder._id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              const verifiedOrder = verifyRes.data?.data?.order;
              if (verifiedOrder?._id) {
                const waUrl = buildWhatsAppOrderUrl({
                  order: verifiedOrder,
                  address: getSelectedShippingAddress(),
                  items: serverItems,
                  total,
                  user,
                });
                setWhatsappOrderUrl(waUrl);
                setConfirmedOrder(verifiedOrder);
                setWhatsappNotice(verifyRes.data?.data?.whatsappNotification || null);
                dispatch(clearCart());
                setShowPaymentModal(false);
                openWhatsAppTab(null, waUrl);
              }
            } catch (verifyErr) {
              setError(verifyErr?.response?.data?.message || 'Payment verification failed');
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false);
              setShowPaymentModal(false);
              setError(`Payment window closed. Order ${createdOrder.orderNumber} remains pending.`);
            },
          },
        });
        rzp.open();
        return;
      }

      const waUrl = buildWhatsAppOrderUrl({
        order: createdOrder,
        address: getSelectedShippingAddress(),
        items: serverItems,
        total,
        user,
      });
      setWhatsappOrderUrl(waUrl);
      setShowPaymentModal(false);
      setConfirmedOrder(createdOrder);
      setWhatsappNotice(orderRes.data?.data?.whatsappNotification || null);
      dispatch(clearCart());
      openWhatsAppTab(waPopup, waUrl);
    } catch (err) {
      if (waPopup && !waPopup.closed) waPopup.close();
      setError(err?.response?.data?.message || err?.message || 'Unable to place order');
    } finally {
      if (chosenMethod !== 'razorpay') {
        setSubmitting(false);
      }
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-black bg-black text-white animate-cd-heart-pop">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          ORDER SAVED TO MONGODB
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-black">
          Order Placed Successfully! Thank you, {confirmedOrder.shippingAddress?.fullName}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Order Number: <strong className="text-black">{confirmedOrder.orderNumber}</strong>
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          MongoDB Order ID: <code className="font-mono text-black">{confirmedOrder._id}</code>
        </p>
        {whatsappNotice?.sent && (
          <p className="mt-2 text-xs font-medium text-emerald-700">
            Store owner notified on WhatsApp ({whatsappNotice.recipient}).
          </p>
        )}
        <p className="mt-2 text-sm text-neutral-600">
          Total: <strong className="text-black">{formatCurrency(confirmedOrder.total)}</strong> · Status:{' '}
          <span className="uppercase">{confirmedOrder.orderStatus}</span> · Payment:{' '}
          <span className="uppercase">
            {confirmedOrder.paymentMethod} / {confirmedOrder.paymentStatus}
          </span>
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {whatsappOrderUrl && (
            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#16A34A] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#15803D]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send Order on WhatsApp</span>
            </a>
          )}
          <Link
            to="/account"
            className="bg-black px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white"
          >
            Track My Orders
          </Link>
          <Link
            to="/shop"
            className="border border-black px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-black"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-black">Your bag is empty</h1>
        <Link
          to="/shop"
          className="mt-6 inline-block bg-black px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white"
        >
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] overflow-x-hidden px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <div className="border-b border-neutral-200 pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
          PROTECTED CHECKOUT
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
          Checkout
        </h1>
      </div>

      {error && (
        <div className="mt-6 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-8 lg:col-span-8">
          <section className="border border-neutral-200 bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
              1. Customer Details
            </h2>
            <p className="mt-2 text-sm text-neutral-700">
              {user?.name} · {user?.email} {user?.phone ? `· ${user.phone}` : ''}
            </p>
          </section>

          <section className="border border-neutral-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
                2. Delivery Address
              </h2>
              {addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewAddress((v) => !v)}
                  className="text-xs font-medium uppercase tracking-wider text-black underline underline-offset-4"
                >
                  {showNewAddress ? 'Select Saved' : '+ Add New Address'}
                </button>
              )}
            </div>

            {!showNewAddress && addresses.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className={`flex flex-col justify-between border p-4 text-left text-xs ${
                      selectedAddressId === addr._id
                        ? 'border-black bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedAddressId(addr._id)}
                      className="text-left"
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-black">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{addr.fullName}</span>
                      </div>
                      <p className="mt-1 text-neutral-600">
                        {addr.houseNumber}, {addr.street}
                      </p>
                      <p className="text-neutral-600">
                        {addr.city}, {addr.state} — {addr.pinCode}
                      </p>
                      <p className="mt-1 text-neutral-500">Phone: {addr.phone}</p>
                    </button>
                    <div className="mt-3 flex justify-end border-t border-neutral-200 pt-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr._id)}
                        aria-label={`Delete address for ${addr.fullName}`}
                        className="inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <form onSubmit={handleSaveAddress} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="addr-name"
                  label="Full Name"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
                <Input
                  id="addr-phone"
                  label="Mobile Number"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                <Input
                  id="addr-pin"
                  label="6-Digit PIN Code"
                  required
                  pattern="\d{6}"
                  value={form.pinCode}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                />
                <Input
                  id="addr-house"
                  label="House / Flat Number"
                  required
                  value={form.houseNumber}
                  onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
                />
                <Input
                  id="addr-street"
                  label="Street / Area"
                  required
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                />
                <Input
                  id="addr-landmark"
                  label="Landmark (Optional)"
                  value={form.landmark}
                  onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                />
                <Input
                  id="addr-city"
                  label="City"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
                <Input
                  id="addr-state"
                  label="State"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
                <div className="sm:col-span-2">
                  <Button type="submit" variant="secondary" size="md">
                    Save Address to Account
                  </Button>
                </div>
              </form>
            )}
          </section>

          <section className="border border-neutral-200 bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
              3. Payment Method
            </h2>
            <div className="mt-4 space-y-3 text-sm">
              <label
                className={`flex cursor-pointer items-center justify-between border p-3.5 ${
                  paymentMethod === 'cod'
                    ? 'border-black bg-neutral-50 font-medium text-black'
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-black"
                  />
                  <span>Cash on Delivery (COD)</span>
                </div>
                <span className="text-[11px] uppercase tracking-wider text-neutral-500">
                  Available
                </span>
              </label>

              <div
                className={`border p-3.5 ${
                  paymentMethod === 'razorpay'
                    ? 'border-black bg-neutral-50'
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="razorpay"
                      checked={paymentMethod === 'razorpay'}
                      onChange={() => setPaymentMethod('razorpay')}
                      className="accent-black"
                    />
                    <span className="font-medium text-black">
                      Razorpay (UPI / Cards / Net Banking / Wallets)
                    </span>
                  </div>
                  <span className="text-[11px] uppercase tracking-wider text-neutral-500">
                    {razorpayConfigured ? 'Ready' : 'Keys Pending'}
                  </span>
                </label>

                <div className="mt-3 flex flex-wrap gap-2 pl-6">
                  {[
                    { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
                    { id: 'credit_card', label: 'Credit Card' },
                    { id: 'debit_card', label: 'Debit Card' },
                    { id: 'netbanking', label: 'Net Banking' },
                    { id: 'wallets', label: 'Wallets' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleOpenUpiModal(m.id)}
                      className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-2.5 py-1.5 text-[11px] font-medium text-black transition-all hover:border-black hover:bg-black hover:text-white active:scale-[0.98]"
                    >
                      <CreditCard className="h-3 w-3" />
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="min-w-0 lg:col-span-4">
          <div className="sticky top-24 border border-neutral-200 bg-neutral-50 p-5 sm:p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
              Order Review ({items.length})
            </h2>
            <div className="mt-4 max-h-60 space-y-3 overflow-y-auto border-b border-neutral-200 pb-4 text-xs">
              {items.map((item) => (
                <div key={item.key} className="flex items-start justify-between gap-3">
                  <CustomizedProductPreview
                    productImage={item.image}
                    productGallery={item.gallery}
                    productTitle={item.title}
                    productSlug={item.slug}
                    color={item.color}
                    placement={item.customization?.placement}
                    printableArea={item.customization?.printableArea}
                    elements={item.customization?.elements || []}
                    designId={item.customization?.designId}
                    className="relative h-16 w-12 shrink-0 overflow-hidden border border-neutral-200 bg-white"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-black">
                      {item.quantity} x {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-neutral-500">
                      {item.size} · {item.color}
                      {item.customization?.fileName ? ` · ${item.customization.fileName}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 font-medium tabular-nums text-black">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-b border-neutral-200 pb-4 text-sm">
              <div className="flex items-center justify-between gap-2 text-neutral-600">
                <span>Subtotal</span>
                <span className="shrink-0 tabular-nums">{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between gap-2 text-neutral-700">
                  <span>Discount ({couponCode})</span>
                  <span className="shrink-0 tabular-nums">-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 text-neutral-600">
                <span>Shipping</span>
                <span className="shrink-0 tabular-nums">
                  {shippingAmount === 0 ? 'Free' : formatCurrency(shippingAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-neutral-600">
                <span>Tax (12%)</span>
                <span className="shrink-0 tabular-nums">{formatCurrency(taxAmount)}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 text-base font-semibold text-black">
              <span>Total</span>
              <span className="shrink-0 tabular-nums">{formatCurrency(total)}</span>
            </div>

            <div className="mt-6 space-y-3">
              <Button
                type="button"
                size="lg"
                className="w-full shadow-sm transition-transform active:scale-[0.99]"
                disabled={submitting}
                onClick={() => handlePlaceOrder(paymentMethod)}
              >
                {submitting
                  ? 'Saving Order...'
                  : paymentMethod === 'razorpay' && razorpayConfigured
                    ? 'Pay & Place Order'
                    : 'Place Order'}
              </Button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleOpenUpiModal('upi')}
                className="flex w-full items-center justify-center gap-2 border border-black bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-black transition-all duration-200 hover:bg-black hover:text-white active:scale-[0.98] disabled:opacity-50"
              >
                <Smartphone className="h-4 w-4 shrink-0" />
                <span>Pay with UPI</span>
              </button>
            </div>

            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-neutral-500">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Prices, inventory &amp; custom designs verified &amp; saved in MongoDB.</span>
            </p>
          </div>
        </aside>
      </div>

      <RazorpayPaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        initialMethod={modalInitialMethod}
        total={total}
        itemCount={items.reduce((sum, i) => sum + i.quantity, 0)}
        customerEmail={user?.email || ''}
        razorpayConfigured={razorpayConfigured}
        submitting={submitting}
        error={error}
        onPayWithRazorpay={() => handlePlaceOrder('razorpay')}
        onPlaceCodOrder={() => handlePlaceOrder('cod')}
      />
    </div>
  );
}
