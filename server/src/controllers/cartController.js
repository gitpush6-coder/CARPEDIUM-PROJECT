import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import CustomDesign from '../models/CustomDesign.js';
import Coupon from '../models/Coupon.js';
import { calculateItemPricing, calculateCartTotals } from '../services/pricingService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, assertValidObjectId } from '../utils/apiError.js';

function resolveCartOwner(req) {
  if (req.user) {
    return { filter: { user: req.user._id }, isGuest: false };
  }
  const guestId = req.headers['x-guest-id'];
  if (typeof guestId === 'string' && guestId.trim().length >= 8) {
    return { filter: { guestCartId: guestId.trim() }, isGuest: true, guestId: guestId.trim() };
  }
  throw new AppError('Authentication or valid x-guest-id header is required', 401);
}

async function loadActiveCoupon(code) {
  if (!code) return null;
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) return null;
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return null;
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return null;
  return coupon;
}

async function formatCartResponse(cart) {
  if (!cart) {
    return { items: [], couponCode: null, summary: calculateCartTotals([]) };
  }
  await cart.populate(
    'items.product',
    'name slug SKU images price inventory sizes colors isCustomizable printableAreas'
  );
  const coupon = await loadActiveCoupon(cart.couponCode);
  const summary = calculateCartTotals(cart.items, { coupon });
  return {
    _id: cart._id,
    items: cart.items,
    couponCode: coupon ? coupon.code : null,
    summary,
  };
}

export const getCart = asyncHandler(async (req, res) => {
  const { filter } = resolveCartOwner(req);
  const cart = await Cart.findOne(filter);
  const data = await formatCartResponse(cart);
  res.status(200).json({ success: true, data });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const { filter, isGuest, guestId } = resolveCartOwner(req);
  const {
    productId,
    size,
    color,
    quantity = 1,
    designId = null,
    customization = null,
  } = req.body || {};

  assertValidObjectId(productId, 'product ID');
  const qty = Math.max(1, Math.min(99, Number(quantity) || 1));

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new AppError('Product not found or unavailable', 404);
  }

  if (!Number.isFinite(Number(product.price)) || Number(product.price) <= 0) {
    throw new AppError('Product price is unavailable. Contact the store for a quote.', 400);
  }

  if (product.inventory < qty) {
    throw new AppError(`Only ${product.inventory} units available in stock`, 400);
  }

  const chosenSize = size || product.sizes[0] || 'N/A';
  const chosenColor = color || product.colors[0] || 'N/A';

  const requestedDesignIds = [...new Set([
    designId,
    ...(Array.isArray(customization?.designIds) ? customization.designIds : []),
    ...(Array.isArray(customization?.elements)
      ? customization.elements.map((element) => element.designId)
      : []),
  ].filter(Boolean).map(String))];
  for (const id of requestedDesignIds) assertValidObjectId(id, 'design ID');
  const designDocs = requestedDesignIds.length
    ? await CustomDesign.find({ _id: { $in: requestedDesignIds } })
    : [];
  if (designDocs.length !== requestedDesignIds.length) {
    throw new AppError('Custom design not found', 404);
  }
  for (const design of designDocs) {
    const ownedByUser = req.user && design.user?.toString() === req.user._id.toString();
    const ownedByGuest = isGuest && design.guestId === guestId;
    if (!ownedByUser && !ownedByGuest) {
      throw new AppError('Forbidden: design does not belong to this session', 403);
    }
  }
  const designDoc =
    designDocs.find((design) => design._id.toString() === String(designId)) || designDocs[0] || null;
  const designReferences = designDocs.map((design) => design._id);

  const hasCustomDesign = Boolean(designDoc) || Boolean(customization?.elements?.length);
  const placement = customization?.placement || designDoc?.placement || '';
  const printMethod = customization?.printMethod || designDoc?.printMethod || '';

  const pricing = calculateItemPricing(product, {
    size: chosenSize,
    color: chosenColor,
    hasCustomDesign,
    printMethod,
    placement,
  });

  let cart = await Cart.findOne(filter);
  if (!cart) {
    cart = new Cart({
      ...(req.user ? { user: req.user._id } : { guestCartId: guestId }),
      items: [],
    });
  }

  const existingIndex = cart.items.findIndex((item) => {
    const sameBasic =
      item.product.toString() === product._id.toString() &&
      item.size === chosenSize &&
      item.color === chosenColor &&
      (item.design?.toString() || null) === (designDoc?._id?.toString() || null);
    if (!sameBasic) return false;
    if (
      JSON.stringify((item.designReferences || []).map(String)) !==
      JSON.stringify(designReferences.map(String))
    ) return false;
    return (
      (item.customization?.placement || '') === placement &&
      (item.customization?.printMethod || '') === printMethod &&
      JSON.stringify(item.customization?.elements || []) ===
        JSON.stringify(customization?.elements || [])
    );
  });

  if (existingIndex >= 0) {
    const nextQty = cart.items[existingIndex].quantity + qty;
    if (nextQty > product.inventory) {
      throw new AppError(`Cannot exceed available inventory (${product.inventory})`, 400);
    }
    cart.items[existingIndex].quantity = nextQty;
    cart.items[existingIndex].unitPrice = pricing.unitPrice;
    cart.items[existingIndex].designReferences = designReferences;
  } else {
    cart.items.push({
      product: product._id,
      size: chosenSize,
      color: chosenColor,
      quantity: qty,
      design: designDoc?._id || null,
      designReferences,
      customization: hasCustomDesign
        ? {
            placement,
            printMethod,
            originalFilename: designDoc?.originalFilename || '',
            designIds: designReferences,
            printableArea:
              product.printableAreas?.get?.(placement) || product.printableAreas?.[placement] || undefined,
            notes: customization?.notes || designDoc?.notes || '',
            transform: customization?.transform || designDoc?.transform,
            elements: Array.isArray(customization?.elements) ? customization.elements : [],
          }
        : undefined,
      unitPrice: pricing.unitPrice,
    });
  }

  for (const design of designDocs) {
    if (design.status === 'uploaded') design.status = 'attached_to_cart';
  }
  if (designDocs.length) await Promise.all(designDocs.map((design) => design.save()));

  await cart.save();
  const data = await formatCartResponse(cart);

  res.status(200).json({
    success: true,
    message: 'Item added to cart',
    data,
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { filter } = resolveCartOwner(req);
  const { itemId } = req.params;
  const { quantity } = req.body || {};

  assertValidObjectId(itemId, 'cart item ID');
  const cart = await Cart.findOne(filter);
  if (!cart) {
    throw new AppError('Cart not found', 404);
  }

  const item = cart.items.id(itemId);
  if (!item) {
    throw new AppError('Cart item not found', 404);
  }

  const nextQty = Number(quantity);
  if (Number.isNaN(nextQty)) {
    throw new AppError('Valid quantity is required', 400);
  }

  if (nextQty <= 0) {
    item.deleteOne();
  } else {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      throw new AppError('Product is no longer available', 400);
    }
    if (nextQty > product.inventory) {
      throw new AppError(`Only ${product.inventory} units available in stock`, 400);
    }
    item.quantity = nextQty;
  }

  await cart.save();
  const data = await formatCartResponse(cart);
  res.status(200).json({ success: true, message: 'Cart updated', data });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const { filter } = resolveCartOwner(req);
  assertValidObjectId(req.params.itemId, 'cart item ID');

  const cart = await Cart.findOne(filter);
  if (!cart) {
    throw new AppError('Cart not found', 404);
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    throw new AppError('Cart item not found', 404);
  }

  item.deleteOne();
  await cart.save();

  const data = await formatCartResponse(cart);
  res.status(200).json({ success: true, message: 'Item removed from cart', data });
});

export const clearCart = asyncHandler(async (req, res) => {
  const { filter } = resolveCartOwner(req);
  const cart = await Cart.findOne(filter);
  if (cart) {
    cart.items = [];
    cart.couponCode = null;
    await cart.save();
  }
  const data = await formatCartResponse(cart);
  res.status(200).json({ success: true, message: 'Cart cleared', data });
});

export const applyCartCoupon = asyncHandler(async (req, res) => {
  const { filter } = resolveCartOwner(req);
  const { code } = req.body || {};
  if (typeof code !== 'string' || !code.trim()) {
    throw new AppError('Coupon code is required', 400);
  }

  const coupon = await loadActiveCoupon(code.trim());
  if (!coupon) {
    throw new AppError('Invalid or expired coupon code', 400);
  }

  const cart = await Cart.findOne(filter);
  if (!cart || cart.items.length === 0) {
    throw new AppError('Your cart is empty', 400);
  }

  cart.couponCode = coupon.code;
  await cart.save();

  const data = await formatCartResponse(cart);
  res.status(200).json({ success: true, message: `Coupon ${coupon.code} applied`, data });
});

export const removeCartCoupon = asyncHandler(async (req, res) => {
  const { filter } = resolveCartOwner(req);
  const cart = await Cart.findOne(filter);
  if (cart) {
    cart.couponCode = null;
    await cart.save();
  }
  const data = await formatCartResponse(cart);
  res.status(200).json({ success: true, message: 'Coupon removed', data });
});

export const mergeGuestCart = asyncHandler(async (req, res) => {
  const guestId = req.headers['x-guest-id'] || req.body?.guestId;
  if (!guestId || typeof guestId !== 'string') {
    const existing = await Cart.findOne({ user: req.user._id });
    const data = await formatCartResponse(existing);
    return res.status(200).json({ success: true, data });
  }

  const guestCart = await Cart.findOne({ guestCartId: guestId.trim() });
  let userCart = await Cart.findOne({ user: req.user._id });

  if (!guestCart) {
    const data = await formatCartResponse(userCart);
    return res.status(200).json({ success: true, data });
  }

  // Claim ownership of any guest-uploaded designs
  await CustomDesign.updateMany(
    { guestId: guestId.trim(), user: null },
    { $set: { user: req.user._id } }
  );

  if (!userCart) {
    guestCart.user = req.user._id;
    guestCart.guestCartId = null;
    await guestCart.save();
    const data = await formatCartResponse(guestCart);
    return res.status(200).json({ success: true, message: 'Guest cart merged', data });
  }

  for (const guestItem of guestCart.items) {
    const product = await Product.findById(guestItem.product);
    if (!product || !product.isActive) continue;

    const matchIndex = userCart.items.findIndex((uItem) => {
      const sameBasic =
        uItem.product.toString() === guestItem.product.toString() &&
        uItem.size === guestItem.size &&
        uItem.color === guestItem.color &&
        (uItem.design?.toString() || null) === (guestItem.design?.toString() || null);
      if (!sameBasic) return false;
      return (
        (uItem.customization?.placement || '') === (guestItem.customization?.placement || '') &&
        (uItem.customization?.printMethod || '') === (guestItem.customization?.printMethod || '') &&
        JSON.stringify(uItem.customization?.elements || []) ===
          JSON.stringify(guestItem.customization?.elements || [])
      );
    });

    if (matchIndex >= 0) {
      userCart.items[matchIndex].quantity = Math.min(
        product.inventory,
        userCart.items[matchIndex].quantity + guestItem.quantity
      );
    } else {
      userCart.items.push(guestItem);
    }
  }

  if (!userCart.couponCode && guestCart.couponCode) {
    userCart.couponCode = guestCart.couponCode;
  }

  await userCart.save();
  await guestCart.deleteOne();

  const data = await formatCartResponse(userCart);
  res.status(200).json({ success: true, message: 'Guest cart merged successfully', data });
});
