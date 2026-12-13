import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Collection from '../models/Collection.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/apiError.js';

export const listProducts = asyncHandler(async (req, res) => {
  const {
    q = '',
    category = '',
    collection = '',
    minPrice,
    maxPrice,
    size = '',
    color = '',
    customizable,
    inStock,
    featured,
    sort = 'featured',
    page = 1,
    limit = 20,
  } = req.query;

  const filter = { isActive: true };

  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { tags: regex }, { SKU: regex }];
  }

  if (category && category !== 'All') {
    const catDoc = await Category.findOne({
      $or: [{ slug: String(category).toLowerCase() }, { name: category }],
      isActive: true,
    });
    if (catDoc) {
      filter.category = catDoc._id;
    } else {
      return res.status(200).json({
        success: true,
        data: { items: [], pagination: { total: 0, page: 1, limit: Number(limit), pages: 0 } },
      });
    }
  }

  if (collection) {
    const colDoc = await Collection.findOne({
      $or: [{ slug: String(collection).toLowerCase() }, { name: collection }],
      isActive: true,
    });
    if (colDoc) {
      filter.collectionRef = colDoc._id;
    } else {
      return res.status(200).json({
        success: true,
        data: { items: [], pagination: { total: 0, page: 1, limit: Number(limit), pages: 0 } },
      });
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }

  if (size && String(size).trim()) {
    filter.sizes = String(size).trim();
  }
  if (color && String(color).trim()) {
    filter.colors = new RegExp(`^${String(color).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  }
  if (customizable === 'true') filter.isCustomizable = true;
  if (inStock === 'true') filter.inventory = { $gt: 0 };
  if (featured === 'true') filter.isFeatured = true;

  const sortMap = {
    featured: { isFeatured: -1, createdAt: -1 },
    newest: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    'name-asc': { name: 1 },
  };
  const sortOrder = sortMap[sort] || sortMap.featured;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('collectionRef', 'name slug')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    slug: req.params.slug.toLowerCase(),
    isActive: true,
  })
    .populate('category', 'name slug')
    .populate('collectionRef', 'name slug');

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json({
    success: true,
    data: { product },
  });
});

export const listCategories = asyncHandler(async (_req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean(),
    Product.aggregate([
      { $match: { isActive: true, category: { $ne: null } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const items = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(String(cat._id)) || 0,
  }));
  res.status(200).json({
    success: true,
    data: { items },
  });
});

export const listCollections = asyncHandler(async (_req, res) => {
  const [collections, counts] = await Promise.all([
    Collection.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean(),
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
  res.status(200).json({
    success: true,
    data: { items },
  });
});
