import User from '../models/User.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Collection from '../models/Collection.js';
import Order from '../models/Order.js';
import CustomDesign from '../models/CustomDesign.js';
import Coupon from '../models/Coupon.js';
import ContactEnquiry from '../models/ContactEnquiry.js';
import { localPrivateStorage } from '../storage/providers/localPrivateStorage.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, assertValidObjectId } from '../utils/apiError.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalCustomers,
    totalProducts,
    totalOrders,
    totalDesigns,
    openEnquiries,
    revenueAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    CustomDesign.countDocuments(),
    ContactEnquiry.countDocuments({ status: 'new' }),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalCustomers,
      totalProducts,
      totalOrders,
      totalDesigns,
      openEnquiries,
      totalPaidRevenue: revenueAgg[0]?.totalRevenue || 0,
    },
  });
});

// PRODUCTS
export const adminListProducts = asyncHandler(async (_req, res) => {
  const items = await Product.find()
    .populate('category', 'name slug')
    .populate('collectionRef', 'name slug')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { items } });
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
  const items = await Category.find().sort({ sortOrder: 1, name: 1 });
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
  const items = await Collection.find().sort({ sortOrder: 1, name: 1 });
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
    .populate('items.designReference');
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

export const adminToggleCustomerStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'customer ID');
  const { isActive } = req.body || {};
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { isActive: Boolean(isActive) } },
    { new: true }
  );
  if (!user) throw new AppError('Customer not found', 404);
  res.status(200).json({ success: true, message: 'Customer status updated', data: { user } });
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

  const fileBuffer = await localPrivateStorage.readFile(design.storageKey);
  res.setHeader('Content-Type', design.mimeType);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${design.originalFilename.replace(/"/g, '')}"`
  );
  res.send(fileBuffer);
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
