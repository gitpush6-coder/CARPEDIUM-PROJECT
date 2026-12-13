import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, assertValidObjectId } from '../utils/apiError.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name slug images price badge category isCustomizable sizes colors'
  );
  res.status(200).json({
    success: true,
    data: { items: wishlist ? wishlist.products : [] },
  });
});

export const addWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.body || {};
  assertValidObjectId(productId, 'product ID');

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ user: req.user._id, products: [] });
  }

  if (!wishlist.products.some((id) => id.toString() === product._id.toString())) {
    wishlist.products.push(product._id);
    await wishlist.save();
  }

  await wishlist.populate(
    'products',
    'name slug images price badge category isCustomizable sizes colors'
  );

  res.status(200).json({
    success: true,
    message: 'Added to wishlist',
    data: { items: wishlist.products },
  });
});

export const removeWishlistItem = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.productId, 'product ID');

  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (wishlist) {
    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== req.params.productId
    );
    await wishlist.save();
    await wishlist.populate(
      'products',
      'name slug images price badge category isCustomizable sizes colors'
    );
  }

  res.status(200).json({
    success: true,
    message: 'Removed from wishlist',
    data: { items: wishlist ? wishlist.products : [] },
  });
});
