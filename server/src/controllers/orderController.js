import crypto from 'node:crypto';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import CustomDesign from '../models/CustomDesign.js';
import Coupon from '../models/Coupon.js';
import Address from '../models/Address.js';
import Order from '../models/Order.js';
import { calculateItemPricing, calculateCartTotals } from '../services/pricingService.js';
import { sendStoreOwnerOrderWhatsApp } from '../services/whatsappNotificationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, assertValidObjectId } from '../utils/apiError.js';

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CD-${datePart}-${randomPart}`;
}

async function resolveShippingAddress(userId, { addressId, shippingAddress }) {
  if (addressId) {
    assertValidObjectId(addressId, 'address ID');
    const addr = await Address.findOne({ _id: addressId, user: userId });
    if (!addr) {
      throw new AppError('Selected delivery address not found', 404);
    }
    return {
      fullName: addr.fullName,
      phone: addr.phone,
      pinCode: addr.pinCode,
      houseNumber: addr.houseNumber,
      street: addr.street,
      landmark: addr.landmark,
      city: addr.city,
      state: addr.state,
      country: addr.country,
    };
  }

  if (
    !shippingAddress ||
    !shippingAddress.fullName ||
    !shippingAddress.phone ||
    !/^\d{6}$/.test(String(shippingAddress.pinCode || '')) ||
    !shippingAddress.houseNumber ||
    !shippingAddress.street ||
    !shippingAddress.city ||
    !shippingAddress.state
  ) {
    throw new AppError('Complete delivery address with valid 6-digit PIN code is required', 400);
  }

  return {
    fullName: String(shippingAddress.fullName).trim(),
    phone: String(shippingAddress.phone).trim(),
    pinCode: String(shippingAddress.pinCode).trim(),
    houseNumber: String(shippingAddress.houseNumber).trim(),
    street: String(shippingAddress.street).trim(),
    landmark: String(shippingAddress.landmark || '').trim(),
    city: String(shippingAddress.city).trim(),
    state: String(shippingAddress.state).trim(),
    country: String(shippingAddress.country || 'India').trim(),
  };
}

async function buildPricedOrderItems(cartItems, userId) {
  const pricedItems = [];

  for (const item of cartItems) {
    const product = await Product.findOne({ _id: item.product, isActive: true });
    if (!product) {
      throw new AppError('One or more products in your cart are no longer available', 400);
    }
    if (!Number.isFinite(Number(product.price)) || Number(product.price) <= 0) {
      throw new AppError(`Price is unavailable for ${product.name}. Contact the store for a quote.`, 400);
    }
    if (product.inventory < item.quantity) {
      throw new AppError(
        `Insufficient stock for ${product.name}. Available: ${product.inventory}`,
        400
      );
    }

    const designIds = [...new Set([
      item.design,
      ...(item.designReferences || []),
      ...(item.customization?.designIds || []),
      ...(item.customization?.elements || []).map((element) => element.designId),
    ].filter(Boolean).map(String))];
    for (const designId of designIds) assertValidObjectId(designId, 'design ID');
    const designDocs = designIds.length
      ? await CustomDesign.find({ _id: { $in: designIds } })
      : [];
    if (
      designDocs.length !== designIds.length ||
      designDocs.some((design) => design.user?.toString() !== userId.toString())
    ) {
      throw new AppError('Invalid or unauthorized custom design reference in cart', 403);
    }
    const designDoc =
      designDocs.find((design) => design._id.toString() === String(item.design)) || designDocs[0] || null;
    const placement = item.customization?.placement || designDoc?.placement || '';
    const printableArea =
      product.printableAreas?.get?.(placement) || product.printableAreas?.[placement] || null;

    const hasCustomDesign =
      Boolean(designDoc) || Boolean(item.customization?.elements?.length);

    const pricing = calculateItemPricing(product, {
      size: item.size,
      color: item.color,
      hasCustomDesign,
      printMethod: item.customization?.printMethod || '',
      placement: item.customization?.placement || '',
    });

    pricedItems.push({
      product: product._id,
      productSnapshot: {
        name: product.name,
        slug: product.slug,
        SKU: product.SKU,
        image: product.images?.[0] || '',
        gallery: product.images || [],
        basePrice: product.price,
      },
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      unitPrice: pricing.unitPrice,
      designReference: designDoc?._id || null,
      designReferences: designDocs.map((design) => design._id),
      customizationSnapshot: hasCustomDesign
        ? {
            placement,
            printMethod: item.customization?.printMethod || designDoc?.printMethod || '',
            originalFilename: designDoc?.originalFilename || '',
            notes: item.customization?.notes || designDoc?.notes || '',
            transform: item.customization?.transform || designDoc?.transform,
            designIds: designDocs.map((design) => design._id),
            printableArea: printableArea
              ? {
                  x: printableArea.x,
                  y: printableArea.y,
                  width: printableArea.width,
                  height: printableArea.height,
                }
              : undefined,
            elements: Array.isArray(item.customization?.elements)
              ? item.customization.elements
              : [],
          }
        : undefined,
    });
  }

  return pricedItems;
}

export const previewCheckout = asyncHandler(async (req, res) => {
  const { couponCode, pinCode = '' } = req.body || {};
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) {
    throw new AppError('Your cart is empty', 400);
  }

  const pricedItems = await buildPricedOrderItems(cart.items, req.user._id);
  const codeToUse = couponCode || cart.couponCode;

  let coupon = null;
  if (codeToUse) {
    coupon = await Coupon.findOne({ code: String(codeToUse).toUpperCase(), isActive: true });
    if (coupon && coupon.expiresAt && coupon.expiresAt < new Date()) coupon = null;
  }

  const summary = calculateCartTotals(pricedItems, { coupon, shippingPin: pinCode });

  res.status(200).json({
    success: true,
    data: {
      items: pricedItems,
      couponCode: coupon ? coupon.code : null,
      summary,
    },
  });
});

export const createOrder = asyncHandler(async (req, res) => {
  const {
    addressId,
    shippingAddress,
    paymentMethod = 'razorpay',
    couponCode,
    idempotencyKey = null,
  } = req.body || {};

  if (idempotencyKey) {
    const existing = await Order.findOne({ idempotencyKey, user: req.user._id });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Order already created',
        data: { order: existing },
      });
    }
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) {
    throw new AppError('Cannot create an order with an empty cart', 400);
  }

  const resolvedAddress = await resolveShippingAddress(req.user._id, {
    addressId,
    shippingAddress,
  });

  const pricedItems = await buildPricedOrderItems(cart.items, req.user._id);

  let coupon = null;
  const codeToUse = couponCode || cart.couponCode;
  if (codeToUse) {
    coupon = await Coupon.findOne({ code: String(codeToUse).toUpperCase(), isActive: true });
    if (coupon && coupon.expiresAt && coupon.expiresAt < new Date()) {
      coupon = null;
    }
  }

  const summary = calculateCartTotals(pricedItems, {
    coupon,
    shippingPin: resolvedAddress.pinCode,
  });

  if (!['razorpay', 'cod'].includes(paymentMethod)) {
    throw new AppError('Unsupported payment method', 400);
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: pricedItems,
    shippingAddress: resolvedAddress,
    couponCode: coupon ? coupon.code : null,
    subtotal: summary.subtotal,
    discountAmount: summary.discountAmount,
    shippingAmount: summary.shippingAmount,
    taxAmount: summary.taxAmount,
    total: summary.total,
    paymentMethod,
    paymentStatus: 'pending',
    orderStatus: paymentMethod === 'cod' ? 'confirmed' : 'pending',
    idempotencyKey: idempotencyKey || undefined,
  });

  // Decrement inventory and link custom designs permanently to this order
  for (const item of pricedItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { inventory: -item.quantity } });
    if (item.designReferences?.length) {
      await CustomDesign.updateMany({ _id: { $in: item.designReferences } }, {
        $set: { order: order._id, status: 'ordered' },
      });
    } else if (item.designReference) {
      await CustomDesign.findByIdAndUpdate(item.designReference, {
        $set: { order: order._id, status: 'ordered' },
      });
    }
  }

  if (coupon) {
    await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usedCount: 1 } });
  }

  cart.items = [];
  cart.couponCode = null;
  await cart.save();

  let whatsappNotification = null;
  if (paymentMethod === 'cod') {
    whatsappNotification = await sendStoreOwnerOrderWhatsApp(order).catch(() => null);
  }

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: { order, whatsappNotification },
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    data: { items: orders },
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');
  const order = await Order.findById(req.params.id)
    .populate('items.designReference', 'originalFilename mimeType fileSize sha256 placement printMethod')
    .populate('items.designReferences', 'originalFilename mimeType fileSize sha256 storageProvider storageKey storageId');
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (req.user.role !== 'admin' && order.user.toString() !== req.user._id.toString()) {
    throw new AppError('Forbidden: you do not have access to this order', 403);
  }

  res.status(200).json({
    success: true,
    data: { order },
  });
});
