export const STORE_OWNER_WHATSAPP_NUMBER = '918446218623';

function formatInr(amount) {
  const num = Number(amount || 0);
  return Number.isFinite(num) ? `₹${num.toLocaleString('en-IN')}` : '₹0';
}

function formatDeliveryAddress(addr = {}) {
  return [
    addr.houseNumber,
    addr.street,
    addr.landmark,
    addr.city,
    addr.state,
    addr.pinCode ? `PIN ${addr.pinCode}` : '',
    addr.country || 'India',
  ]
    .filter(Boolean)
    .join(', ');
}

function formatOrderItemLine(item, index) {
  const name =
    item?.productSnapshot?.name ||
    item?.product?.name ||
    item?.title ||
    item?.name ||
    'Product';
  const quantity = Math.max(1, Number(item?.quantity || 1));
  const unitPrice = Number(
    item?.unitPrice ?? item?.price ?? item?.product?.price ?? 0
  );
  const lineTotal = unitPrice * quantity;

  const variantParts = [item?.size, item?.color].filter(
    (v) => v && v !== 'N/A'
  );
  const custom = item?.customizationSnapshot || item?.customization || null;
  if (custom?.printMethod) variantParts.push(custom.printMethod);
  if (custom?.placement) variantParts.push(custom.placement);

  const variantText = variantParts.length ? ` (${variantParts.join(' / ')})` : '';
  return `${index + 1}. ${name}${variantText} x ${quantity} — ${formatInr(unitPrice)} each (Total: ${formatInr(lineTotal)})`;
}

/**
 * Builds the plain-text WhatsApp order message from checkout/order details.
 */
export function buildWhatsAppOrderMessage({
  order = null,
  address = null,
  items = [],
  total = 0,
  user = null,
} = {}) {
  const shipping = order?.shippingAddress || address || {};
  const customerName = shipping.fullName || user?.name || 'Customer';
  const customerPhone = shipping.phone || user?.phone || 'Not provided';
  const orderRef = order?.orderNumber || order?._id || '';
  const orderMongoId = order?._id || '';
  const orderItems =
    Array.isArray(order?.items) && order.items.length > 0 ? order.items : items || [];
  const finalTotal = order?.total ?? total ?? 0;
  const deliveryAddress = formatDeliveryAddress(shipping) || 'Not provided';

  const lines = [
    'CARPE DIEM — NEW ORDER',
    ...(orderRef ? [`Order No: ${orderRef}`] : []),
    ...(orderMongoId && String(orderMongoId) !== String(orderRef)
      ? [`Order ID: ${orderMongoId}`]
      : []),
    `Customer: ${customerName}`,
    `Phone: ${customerPhone}`,
    ...(order?.paymentMethod
      ? [
          `Payment: ${String(order.paymentMethod).toUpperCase()} (${order.paymentStatus || 'pending'})`,
        ]
      : []),
    '',
    'Items:',
    ...orderItems.map((item, idx) => formatOrderItemLine(item, idx)),
    '',
    `Total Amount: ${formatInr(finalTotal)}`,
    `Delivery Address: ${deliveryAddress}`,
  ];

  return lines.join('\n');
}

/**
 * Builds the properly URL-encoded https://wa.me link for the store owner.
 */
export function buildWhatsAppOrderUrl(params = {}) {
  const message = buildWhatsAppOrderMessage(params);
  return `https://wa.me/${STORE_OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
