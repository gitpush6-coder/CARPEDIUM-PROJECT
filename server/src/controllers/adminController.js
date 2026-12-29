import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import User from '../models/User.js';
import Address from '../models/Address.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Collection from '../models/Collection.js';
import Order from '../models/Order.js';
import CustomDesign from '../models/CustomDesign.js';
import Coupon from '../models/Coupon.js';
import ContactEnquiry from '../models/ContactEnquiry.js';
import Brand from '../models/Brand.js';
import Payment from '../models/Payment.js';
import Review from '../models/Review.js';
import StoreSetting from '../models/StoreSetting.js';
import {
  isRazorpayConfigured,
  verifyRazorpaySignature,
  createRazorpayRefund,
} from '../services/paymentService.js';
import { sendSecureDesignDownload } from './designController.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, assertValidObjectId } from '../utils/apiError.js';
import { inspectDesignBuffer } from '../utils/fileSignature.js';

const PRODUCT_MEDIA_DIR = process.env.VERCEL
  ? '/tmp/product-media'
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads/product-media');
const ALLOWED_PRODUCT_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalCustomers,
    totalProducts,
    totalCategories,
    totalCollections,
    totalOrders,
    totalDesigns,
    openEnquiries,
    lowStockCount,
    revenueAgg,
    dailySales,
    ordersByStatus,
    recentOrders,
    recentCustomers,
    recentDesigns,
    topProducts,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments({ isActive: true }),
    Category.countDocuments({ isActive: true }),
    Collection.countDocuments({ isActive: true }),
    Order.countDocuments(),
    CustomDesign.countDocuments(),
    ContactEnquiry.countDocuments({ status: 'new' }),
    Product.countDocuments({ isActive: true, inventory: { $lte: 10 } }),
    Order.aggregate([
      {
        $group: {
          _id: null,
          totalPaidRevenue: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$total', 0] },
          },
          totalOrderValue: { $sum: '$total' },
        },
      },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]),
    Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    User.find({ role: 'customer' })
      .select('name email isActive createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    CustomDesign.find()
      .populate('user', 'name email')
      .select('originalFilename placement printMethod status createdAt user')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productSnapshot.name',
          unitsSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.unitPrice', '$items.quantity'] } },
        },
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 },
    ]),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalCustomers,
      totalProducts,
      totalCategories,
      totalCollections,
      totalOrders,
      totalDesigns,
      openEnquiries,
      lowStockCount,
      totalPaidRevenue: revenueAgg[0]?.totalPaidRevenue || 0,
      totalOrderValue: revenueAgg[0]?.totalOrderValue || 0,
      dailySales,
      ordersByStatus,
      recentOrders,
      recentCustomers,
      recentDesigns,
      topProducts,
    },
  });
});

// PRODUCTS
export const adminListProducts = asyncHandler(async (_req, res) => {
  const items = await Product.find()
    .populate('category', 'name slug')
    .populate('collectionRef', 'name slug')
    .populate('brand', 'name slug')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { items } });
});

export const adminUploadProductMedia = asyncHandler(async (req, res) => {
  const files = Array.isArray(req.files) ? req.files : [];
  if (!files.length) {
    throw new AppError('At least one product image file (PNG, JPG, WEBP) is required', 400);
  }

  await fs.mkdir(PRODUCT_MEDIA_DIR, { recursive: true });

  const uploaded = [];
  for (const file of files) {
    if (!ALLOWED_PRODUCT_IMAGE_MIMES.has(file.mimetype)) {
      throw new AppError('Unsupported product image format. Allowed formats: PNG, JPG, WEBP.', 400);
    }
    const { buffer, mimeType, extension } = inspectDesignBuffer({
      buffer: file.buffer,
      mimeType: file.mimetype,
    });
    const filename = `${crypto.randomUUID()}${extension}`;
    const destPath = path.join(PRODUCT_MEDIA_DIR, filename);
    await fs.writeFile(destPath, buffer);
    uploaded.push({
      url: `/api/v1/products/media/${filename}`,
      filename,
      originalFilename: file.originalname,
      mimeType,
      size: buffer.length,
    });
  }

  res.status(201).json({ success: true, data: { items: uploaded } });
});

export const adminCreateProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, message: 'Product created', data: { product } });
});

export const adminUpdateProduct = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'product ID');
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!product) throw new AppError('Product not found', 404);
  res.status(200).json({ success: true, message: 'Product updated', data: { product } });
});

export const adminDeleteProduct = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'product ID');
  const referencedInOrder = await Order.exists({ 'items.product': req.params.id });
  if (referencedInOrder) {
    const archived = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false } },
      { new: true }
    );
    if (!archived) throw new AppError('Product not found', 404);
    return res.status(200).json({
      success: true,
      message: 'Product is referenced by orders and was archived (isActive=false)',
      data: { product: archived },
    });
  }

  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Product not found', 404);
  res.status(200).json({ success: true, message: 'Product deleted' });
});

// CATEGORIES
export const adminListCategories = asyncHandler(async (_req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ sortOrder: 1, name: 1 }).lean(),
    Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const items = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(String(cat._id)) || 0,
  }));
  res.status(200).json({ success: true, data: { items } });
});

export const adminCreateCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, message: 'Category created', data: { category } });
});

export const adminUpdateCategory = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'category ID');
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!category) throw new AppError('Category not found', 404);
  res.status(200).json({ success: true, message: 'Category updated', data: { category } });
});

export const adminDeleteCategory = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'category ID');
  const inUse = await Product.exists({ category: req.params.id, isActive: true });
  if (inUse) {
    throw new AppError('Cannot delete a category referenced by active products', 409);
  }
  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Category not found', 404);
  res.status(200).json({ success: true, message: 'Category deleted' });
});

// COLLECTIONS
export const adminListCollections = asyncHandler(async (_req, res) => {
  const [collections, counts] = await Promise.all([
    Collection.find().sort({ sortOrder: 1, name: 1 }).lean(),
    Product.aggregate([
      { $match: { isActive: true, collectionRef: { $ne: null } } },
      { $group: { _id: '$collectionRef', count: { $sum: 1 } } },
    ]),
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const items = collections.map((col) => ({
    ...col,
    productCount: countMap.get(String(col._id)) || 0,
  }));
  res.status(200).json({ success: true, data: { items } });
});

export const adminCreateCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.create(req.body);
  res.status(201).json({ success: true, message: 'Collection created', data: { collection } });
});

export const adminUpdateCollection = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'collection ID');
  const collection = await Collection.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!collection) throw new AppError('Collection not found', 404);
  res.status(200).json({ success: true, message: 'Collection updated', data: { collection } });
});

export const adminDeleteCollection = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'collection ID');
  const inUse = await Product.exists({ collectionRef: req.params.id, isActive: true });
  if (inUse) {
    throw new AppError('Cannot delete a collection referenced by active products', 409);
  }
  const deleted = await Collection.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Collection not found', 404);
  res.status(200).json({ success: true, message: 'Collection deleted' });
});

// ORDERS
export const adminListOrders = asyncHandler(async (_req, res) => {
  const items = await Order.find()
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { items } });
});

export const adminGetOrderById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('items.designReference')
    .populate('items.designReferences');
  if (!order) throw new AppError('Order not found', 404);
  res.status(200).json({ success: true, data: { order } });
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');
  const { orderStatus, paymentStatus, productionStatus } = req.body || {};
  const updates = {};
  if (orderStatus) updates.orderStatus = orderStatus;
  if (paymentStatus) updates.paymentStatus = paymentStatus;
  if (productionStatus) updates.productionStatus = productionStatus;

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!order) throw new AppError('Order not found', 404);
  res.status(200).json({ success: true, message: 'Order status updated', data: { order } });
});

// CUSTOMERS
export const adminListCustomers = asyncHandler(async (_req, res) => {
  const items = await User.find({ role: 'customer' }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { items } });
});

export const adminGetCustomerById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'customer ID');
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' }).lean();
  if (!customer) throw new AppError('Customer not found', 404);

  const [addresses, orders] = await Promise.all([
    Address.find({ user: req.params.id }).sort({ isDefault: -1, createdAt: -1 }).lean(),
    Order.find({ user: req.params.id }).sort({ createdAt: -1 }).lean(),
  ]);

  const nonCancelled = orders.filter((o) => o.orderStatus !== 'cancelled');
  const totalSpending = nonCancelled.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const averageOrderValue = nonCancelled.length ? Math.round(totalSpending / nonCancelled.length) : 0;
  const lastOrderDate = orders[0]?.createdAt || null;

  const primaryShipping = addresses[0] || orders[0]?.shippingAddress || null;
  const billingAddress = primaryShipping
    ? { ...primaryShipping, sameAsShipping: true }
    : null;

  res.status(200).json({
    success: true,
    data: {
      customer,
      addresses,
      shippingAddress: primaryShipping,
      billingAddress,
      orders,
      stats: {
        totalOrders: orders.length,
        totalSpending,
        averageOrderValue,
        lastOrderDate,
      },
    },
  });
});

export const adminUpdateCustomer = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'customer ID');
  const { name, email, phone, isActive } = req.body || {};

  const existing = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!existing) throw new AppError('Customer not found', 404);

  const updates = {};
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      throw new AppError('Name must be at least 2 characters', 400);
    }
    updates.name = name.trim();
  }
  if (email !== undefined) {
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+$/.test(normalizedEmail)) {
      throw new AppError('Please provide a valid email address', 400);
    }
    const emailConflict = await User.exists({ email: normalizedEmail, _id: { $ne: req.params.id } });
    if (emailConflict) {
      throw new AppError('Another account already uses this email address', 409);
    }
    updates.email = normalizedEmail;
  }
  if (phone !== undefined) {
    updates.phone = phone === null || String(phone).trim() === '' ? undefined : String(phone).trim();
  }
  if (isActive !== undefined) {
    updates.isActive = Boolean(isActive);
  }

  const updated = await User.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );
  res.status(200).json({
    success: true,
    message: 'Customer profile updated',
    data: { customer: updated },
  });
});

export const adminToggleCustomerStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'customer ID');
  const { isActive } = req.body || {};
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'customer' },
    { $set: { isActive: Boolean(isActive) } },
    { new: true }
  );
  if (!user) throw new AppError('Customer not found', 404);
  res.status(200).json({ success: true, message: 'Customer status updated', data: { user } });
});

export const adminDeleteCustomer = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'customer ID');
  const existing = await User.findOne({ _id: req.params.id, role: 'customer' }).lean();
  if (!existing) throw new AppError('Customer not found', 404);

  const preservedOrdersCount = await Order.countDocuments({ user: req.params.id });
  await User.deleteOne({ _id: req.params.id, role: 'customer' });

  res.status(200).json({
    success: true,
    message:
      preservedOrdersCount > 0
        ? `Customer deleted (${preservedOrdersCount} associated order record(s) preserved)`
        : 'Customer deleted',
    data: { deletedId: req.params.id, preservedOrdersCount },
  });
});

// DESIGNS
export const adminListDesigns = asyncHandler(async (_req, res) => {
  const items = await CustomDesign.find()
    .populate('user', 'name email')
    .populate('order', 'orderNumber orderStatus')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { items } });
});

export const adminDownloadDesign = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'design ID');
  const design = await CustomDesign.findById(req.params.id);
  if (!design) throw new AppError('Design not found', 404);

  await sendSecureDesignDownload(design, res);
});

export const adminUpdateDesignStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'design ID');
  const { status } = req.body || {};
  const design = await CustomDesign.findByIdAndUpdate(
    req.params.id,
    { $set: { status } },
    { new: true, runValidators: true }
  );
  if (!design) throw new AppError('Design not found', 404);
  res.status(200).json({ success: true, message: 'Design status updated', data: { design } });
});

// COUPONS
export const adminListCoupons = asyncHandler(async (_req, res) => {
  const items = await Coupon.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { items } });
});

export const adminCreateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, message: 'Coupon created', data: { coupon } });
});

export const adminUpdateCoupon = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'coupon ID');
  const coupon = await Coupon.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!coupon) throw new AppError('Coupon not found', 404);
  res.status(200).json({ success: true, message: 'Coupon updated', data: { coupon } });
});

// ENQUIRIES
export const adminListEnquiries = asyncHandler(async (_req, res) => {
  const items = await ContactEnquiry.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { items } });
});

export const adminUpdateEnquiryStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'enquiry ID');
  const { status } = req.body || {};
  const enquiry = await ContactEnquiry.findByIdAndUpdate(
    req.params.id,
    { $set: { status } },
    { new: true, runValidators: true }
  );
  if (!enquiry) throw new AppError('Enquiry not found', 404);
  res.status(200).json({ success: true, message: 'Enquiry updated', data: { enquiry } });
});

// BRANDS
export const adminListBrands = asyncHandler(async (_req, res) => {
  const items = await Brand.find().sort({ name: 1 });
  res.status(200).json({ success: true, data: { items } });
});

export const adminCreateBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.create(req.body);
  res.status(201).json({ success: true, message: 'Brand created', data: { brand } });
});

export const adminUpdateBrand = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'brand ID');
  const brand = await Brand.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!brand) throw new AppError('Brand not found', 404);
  res.status(200).json({ success: true, message: 'Brand updated', data: { brand } });
});

export const adminDeleteBrand = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'brand ID');
  const deleted = await Brand.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Brand not found', 404);
  res.status(200).json({ success: true, message: 'Brand deleted' });
});

async function syncOrderPaymentState(orderId) {
  const order = await Order.findById(orderId);
  if (!order) return null;

  const activePayments = await Payment.find({
    order: orderId,
    status: { $ne: 'voided' },
  }).lean();

  const capturedSum = activePayments
    .filter((p) => p.status === 'captured')
    .reduce((sum, p) => sum + Math.max(0, Number(p.amount || 0) - Number(p.refundAmount || 0)), 0);
  const refundedSum = activePayments
    .filter((p) => p.status === 'refunded' || Number(p.refundAmount || 0) > 0)
    .reduce((sum, p) => sum + (p.status === 'refunded' ? Number(p.refundAmount || p.amount || 0) : Number(p.refundAmount || 0)), 0);
  const hasFailed = activePayments.some((p) => p.status === 'failed');

  if (capturedSum >= Number(order.total || 0) && capturedSum > 0) {
    order.paymentStatus = 'paid';
    if (order.orderStatus === 'pending') order.orderStatus = 'confirmed';
  } else if (refundedSum > 0 && capturedSum === 0) {
    order.paymentStatus = 'refunded';
  } else if (hasFailed && capturedSum === 0 && order.paymentMethod !== 'cod') {
    order.paymentStatus = 'failed';
  } else {
    order.paymentStatus = 'pending';
  }

  await order.save();
  return order;
}

// PAYMENTS
export const adminListPayments = asyncHandler(async (_req, res) => {
  const [items, orders] = await Promise.all([
    Payment.find()
      .populate('user', 'name email phone')
      .populate('order', 'orderNumber orderStatus paymentMethod paymentStatus total shippingAddress createdAt')
      .sort({ createdAt: -1 })
      .lean(),
    Order.find()
      .populate('user', 'name email phone')
      .select('orderNumber paymentMethod paymentStatus total orderStatus shippingAddress createdAt user')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  // Identify orders that do not yet have a non-voided Payment record so stats never double-count
  const ordersWithNonVoidPayment = new Set(
    items.filter((p) => p.status !== 'voided' && p.order?._id).map((p) => String(p.order._id))
  );

  const collectedFromPayments = items
    .filter((p) => p.status === 'captured')
    .reduce((sum, p) => sum + Math.max(0, Number(p.amount || 0) - Number(p.refundAmount || 0)), 0);
  const legacyPaidWithoutPayment = orders
    .filter(
      (o) =>
        o.paymentStatus === 'paid' &&
        o.orderStatus !== 'cancelled' &&
        !ordersWithNonVoidPayment.has(String(o._id))
    )
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const totalCollectedRevenue = collectedFromPayments + legacyPaidWithoutPayment;

  const pendingOrders = orders.filter(
    (o) =>
      o.paymentStatus === 'pending' &&
      o.orderStatus !== 'cancelled' &&
      !items.some((p) => String(p.order?._id) === String(o._id) && p.status === 'captured')
  );
  const pendingCollections = pendingOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

  const successfulPaymentsCount =
    items.filter((p) => p.status === 'captured').length +
    orders.filter((o) => o.paymentStatus === 'paid' && !ordersWithNonVoidPayment.has(String(o._id)))
      .length;

  const failedPaymentsCount =
    items.filter((p) => p.status === 'failed').length +
    orders.filter((o) => o.paymentStatus === 'failed' && !ordersWithNonVoidPayment.has(String(o._id)))
      .length;

  const totalRefunds = items.reduce((sum, p) => {
    if (p.status === 'refunded') return sum + Number(p.refundAmount || p.amount || 0);
    return sum + Number(p.refundAmount || 0);
  }, 0);

  // Payment method distribution across non-cancelled orders + payment records
  const razorpayOrders = orders.filter(
    (o) => o.paymentMethod === 'razorpay' && o.orderStatus !== 'cancelled'
  );
  const codOrders = orders.filter(
    (o) => o.paymentMethod === 'cod' && o.orderStatus !== 'cancelled'
  );

  res.status(200).json({
    success: true,
    data: {
      items,
      orders,
      razorpayConfigured: isRazorpayConfigured(),
      metrics: {
        totalCollectedRevenue,
        pendingCollections,
        pendingOrdersCount: pendingOrders.length,
        successfulPaymentsCount,
        failedPaymentsCount,
        totalRefunds,
      },
      methodBreakdown: {
        razorpayCount: razorpayOrders.length,
        razorpayVolume: razorpayOrders.reduce((s, o) => s + Number(o.total || 0), 0),
        codCount: codOrders.length,
        codVolume: codOrders.reduce((s, o) => s + Number(o.total || 0), 0),
      },
    },
  });
});

export const adminCreateManualPayment = asyncHandler(async (req, res) => {
  const {
    orderId,
    gateway = 'cod',
    amount,
    transactionId = '',
    evidenceReference = '',
    status = 'captured',
    reconciliationStatus = 'reconciled',
    adminNotes = '',
  } = req.body || {};

  assertValidObjectId(orderId, 'order ID');
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Linked order not found', 404);
  if (order.orderStatus === 'cancelled') {
    throw new AppError('Cannot record a payment against a cancelled order', 400);
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new AppError('Valid payment amount (> 0) is required', 400);
  }
  if (!['cod', 'razorpay'].includes(gateway)) {
    throw new AppError('Invalid payment method', 400);
  }
  if (!['created', 'captured', 'failed'].includes(status)) {
    throw new AppError('Invalid initial payment status', 400);
  }
  if (status === 'captured' && !String(evidenceReference || transactionId).trim()) {
    throw new AppError(
      'Receipt/UTR/Evidence reference is required before marking a manual payment as captured',
      400
    );
  }

  const existingCaptured = await Payment.findOne({
    order: order._id,
    status: 'captured',
  }).lean();
  if (existingCaptured && status === 'captured') {
    throw new AppError(
      `Order ${order.orderNumber} already has a captured payment record (${existingCaptured._id})`,
      409
    );
  }

  const payment = await Payment.create({
    order: order._id,
    user: order.user,
    gateway,
    source: 'manual',
    transactionId: String(transactionId || '').trim() || `MANUAL-${Date.now()}`,
    amount: numericAmount,
    currency: 'INR',
    status,
    reconciliationStatus:
      status === 'captured' ? reconciliationStatus || 'reconciled' : 'unreconciled',
    evidenceReference: String(evidenceReference || '').trim(),
    adminNotes: String(adminNotes || '').trim(),
    verificationDetails:
      status === 'captured'
        ? {
            mode: 'manual-admin-evidence',
            verifiedBy: req.user.email,
            verifiedAt: new Date().toISOString(),
            evidenceReference: String(evidenceReference || transactionId).trim(),
          }
        : null,
    auditLogs: [
      {
        action: 'manual_payment_created',
        actorEmail: req.user.email,
        note: `Recorded manual ${gateway.toUpperCase()} entry of ₹${numericAmount} (${status})`,
        metadata: { orderNumber: order.orderNumber, evidenceReference },
      },
    ],
  });

  await syncOrderPaymentState(order._id);
  const populated = await Payment.findById(payment._id)
    .populate('user', 'name email phone')
    .populate('order', 'orderNumber orderStatus paymentMethod paymentStatus total shippingAddress createdAt');

  res.status(201).json({
    success: true,
    message: 'Manual payment recorded in MongoDB Atlas',
    data: { payment: populated },
  });
});

export const adminUpdateManualPayment = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'payment ID');
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw new AppError('Payment record not found', 404);

  const {
    amount,
    transactionId,
    evidenceReference,
    reconciliationStatus,
    adminNotes,
    status,
  } = req.body || {};

  // Verified gateway records cannot have amount, method, or transaction identity overwritten
  if (payment.source !== 'manual') {
    const updates = {};
    if (adminNotes !== undefined) updates.adminNotes = String(adminNotes).trim();
    if (
      reconciliationStatus &&
      ['unreconciled', 'reconciled', 'disputed'].includes(reconciliationStatus)
    ) {
      updates.reconciliationStatus = reconciliationStatus;
    }
    if (evidenceReference !== undefined) {
      updates.evidenceReference = String(evidenceReference).trim();
    }

    const updated = await Payment.findByIdAndUpdate(
      payment._id,
      {
        $set: updates,
        $push: {
          auditLogs: {
            action: 'gateway_reconciliation_updated',
            actorEmail: req.user.email,
            note: 'Updated admin notes / reconciliation status on gateway record',
          },
        },
      },
      { new: true }
    )
      .populate('user', 'name email phone')
      .populate('order', 'orderNumber orderStatus paymentMethod paymentStatus total shippingAddress createdAt');

    return res.status(200).json({
      success: true,
      message: 'Reconciliation details updated',
      data: { payment: updated },
    });
  }

  if (payment.status === 'voided' || payment.status === 'refunded') {
    throw new AppError(`Cannot modify a ${payment.status} payment entry`, 400);
  }

  if (amount !== undefined) {
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) throw new AppError('Valid amount (> 0) required', 400);
    payment.amount = n;
  }
  if (transactionId !== undefined) payment.transactionId = String(transactionId).trim();
  if (evidenceReference !== undefined) payment.evidenceReference = String(evidenceReference).trim();
  if (adminNotes !== undefined) payment.adminNotes = String(adminNotes).trim();
  if (
    reconciliationStatus &&
    ['unreconciled', 'reconciled', 'disputed'].includes(reconciliationStatus)
  ) {
    payment.reconciliationStatus = reconciliationStatus;
  }
  if (status && ['created', 'captured', 'failed'].includes(status)) {
    if (status === 'captured' && !String(payment.evidenceReference || payment.transactionId).trim()) {
      throw new AppError('Evidence reference is required before capturing manual payment', 400);
    }
    payment.status = status;
  }

  payment.auditLogs.push({
    action: 'manual_payment_updated',
    actorEmail: req.user.email,
    note: `Updated manual payment (${payment.status} / ${payment.reconciliationStatus})`,
  });

  await payment.save();
  await syncOrderPaymentState(payment.order);

  const populated = await Payment.findById(payment._id)
    .populate('user', 'name email phone')
    .populate('order', 'orderNumber orderStatus paymentMethod paymentStatus total shippingAddress createdAt');

  res.status(200).json({
    success: true,
    message: 'Manual payment entry updated',
    data: { payment: populated },
  });
});

export const adminVerifyPayment = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'payment ID');
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw new AppError('Payment record not found', 404);
  if (payment.status === 'voided') throw new AppError('Voided payment cannot be verified', 400);

  const {
    evidenceReference,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body || {};

  if (payment.source === 'gateway' && payment.gateway === 'razorpay') {
    if (razorpay_order_id && razorpay_payment_id && razorpay_signature) {
      const valid = verifyRazorpaySignature({
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        signature: razorpay_signature,
      });
      if (!valid) {
        payment.status = 'failed';
        payment.auditLogs.push({
          action: 'gateway_verification_failed',
          actorEmail: req.user.email,
          note: 'Server-side Razorpay signature verification failed',
        });
        await payment.save();
        await syncOrderPaymentState(payment.order);
        throw new AppError('Invalid Razorpay payment signature', 400);
      }
      payment.transactionId = razorpay_payment_id;
      payment.status = 'captured';
      payment.reconciliationStatus = 'reconciled';
      payment.verificationDetails = {
        mode: 'razorpay-signature-verified',
        verifiedBy: req.user.email,
        verifiedAt: new Date().toISOString(),
      };
    } else if (!isRazorpayConfigured()) {
      throw new AppError(
        'Razorpay credentials are pending in server/.env. Cannot verify gateway payment without live Razorpay configuration or signed gateway proof.',
        503
      );
    } else {
      throw new AppError('Razorpay order ID, payment ID, and signature are required', 400);
    }
  } else {
    const finalEvidence = String(evidenceReference || payment.evidenceReference || '').trim();
    if (!finalEvidence) {
      throw new AppError(
        'Collection evidence/receipt reference is required to verify COD or manual collection.',
        400
      );
    }
    payment.evidenceReference = finalEvidence;
    payment.status = 'captured';
    payment.reconciliationStatus = 'reconciled';
    payment.verificationDetails = {
      mode: 'manual-evidence-verified',
      verifiedBy: req.user.email,
      verifiedAt: new Date().toISOString(),
      evidenceReference: finalEvidence,
    };
  }

  payment.auditLogs.push({
    action: 'payment_verified',
    actorEmail: req.user.email,
    note: `Verified ${payment.gateway.toUpperCase()} collection (${payment.evidenceReference || payment.transactionId})`,
  });

  await payment.save();
  await syncOrderPaymentState(payment.order);

  const populated = await Payment.findById(payment._id)
    .populate('user', 'name email phone')
    .populate('order', 'orderNumber orderStatus paymentMethod paymentStatus total shippingAddress createdAt');

  res.status(200).json({
    success: true,
    message: 'Payment verified and reconciled in MongoDB',
    data: { payment: populated },
  });
});

export const adminRefundPayment = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'payment ID');
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw new AppError('Payment record not found', 404);
  if (payment.status !== 'captured') {
    throw new AppError('Only captured payments are eligible for refund', 400);
  }

  const remainingRefundable = Math.max(0, Number(payment.amount) - Number(payment.refundAmount || 0));
  const requestedAmount = req.body?.amount !== undefined ? Number(req.body.amount) : remainingRefundable;
  const reason = String(req.body?.reason || '').trim();

  if (!Number.isFinite(requestedAmount) || requestedAmount <= 0 || requestedAmount > remainingRefundable) {
    throw new AppError(
      `Invalid refund amount. Maximum refundable balance is ₹${remainingRefundable}.`,
      400
    );
  }
  if (!reason) {
    throw new AppError('Refund reason is required for audit trail', 400);
  }

  let gatewayRefundId = null;
  if (payment.gateway === 'razorpay' && payment.source === 'gateway') {
    const gwRefund = await createRazorpayRefund({
      razorpayPaymentId: payment.transactionId,
      amountInInr: requestedAmount,
      notes: { reason, initiatedBy: req.user.email },
    });
    gatewayRefundId = gwRefund?.id || null;
  }

  payment.refundAmount = Number(payment.refundAmount || 0) + requestedAmount;
  payment.refundReason = reason;
  payment.refundedAt = new Date();
  if (gatewayRefundId) payment.refundId = gatewayRefundId;
  if (payment.refundAmount >= Number(payment.amount)) {
    payment.status = 'refunded';
  }

  payment.auditLogs.push({
    action: 'payment_refunded',
    actorEmail: req.user.email,
    note: `Refunded ₹${requestedAmount} (${reason})`,
    metadata: { gatewayRefundId, totalRefunded: payment.refundAmount },
  });

  await payment.save();
  await syncOrderPaymentState(payment.order);

  const populated = await Payment.findById(payment._id)
    .populate('user', 'name email phone')
    .populate('order', 'orderNumber orderStatus paymentMethod paymentStatus total shippingAddress createdAt');

  res.status(200).json({
    success: true,
    message: 'Refund processed and recorded in audit trail',
    data: { payment: populated },
  });
});

export const adminVoidManualPayment = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'payment ID');
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw new AppError('Payment record not found', 404);

  if (payment.source !== 'manual') {
    throw new AppError(
      'Verified gateway payment records cannot be voided or deleted. Use the refund workflow if reversing a captured gateway payment.',
      403
    );
  }
  if (payment.status === 'voided') {
    throw new AppError('This manual entry is already voided', 400);
  }

  const reason = String(req.body?.reason || '').trim();
  if (!reason) {
    throw new AppError('Void reason is required to preserve audit history', 400);
  }

  payment.status = 'voided';
  payment.adminNotes = [payment.adminNotes, `[VOIDED: ${reason}]`].filter(Boolean).join(' · ');
  payment.auditLogs.push({
    action: 'manual_payment_voided',
    actorEmail: req.user.email,
    note: `Voided manual payment entry (${reason})`,
  });

  await payment.save();
  await syncOrderPaymentState(payment.order);

  const populated = await Payment.findById(payment._id)
    .populate('user', 'name email phone')
    .populate('order', 'orderNumber orderStatus paymentMethod paymentStatus total shippingAddress createdAt');

  res.status(200).json({
    success: true,
    message: 'Manual entry voided with audit history preserved',
    data: { payment: populated },
  });
});

// REVIEWS
export const adminListReviews = asyncHandler(async (_req, res) => {
  const items = await Review.find()
    .populate('product', 'name slug')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { items } });
});

export const adminUpdateReviewStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'review ID');
  const { status } = req.body || {};
  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { $set: { status } },
    { new: true, runValidators: true }
  );
  if (!review) throw new AppError('Review not found', 404);
  res.status(200).json({ success: true, message: 'Review status updated', data: { review } });
});

export const adminDeleteReview = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'review ID');
  const deleted = await Review.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Review not found', 404);
  res.status(200).json({ success: true, message: 'Review deleted' });
});

// STORE SETTINGS
export const adminGetSettings = asyncHandler(async (_req, res) => {
  let settings = await StoreSetting.findOne({ key: 'default' });
  if (!settings) {
    settings = await StoreSetting.create({ key: 'default' });
  }
  res.status(200).json({
    success: true,
    data: {
      settings,
      razorpayConfigured: isRazorpayConfigured(),
    },
  });
});

export const adminUpdateSettings = asyncHandler(async (req, res) => {
  const { _id, key, createdAt, updatedAt, __v, ...allowedUpdates } = req.body || {};
  const settings = await StoreSetting.findOneAndUpdate(
    { key: 'default' },
    { $set: allowedUpdates },
    { new: true, upsert: true, runValidators: true }
  );
  res.status(200).json({
    success: true,
    message: 'Store settings saved to MongoDB',
    data: { settings, razorpayConfigured: isRazorpayConfigured() },
  });
});
