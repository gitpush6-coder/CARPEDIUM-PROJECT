import CustomDesign from '../models/CustomDesign.js';
import { localPrivateStorage } from '../storage/providers/localPrivateStorage.js';
import { validateAndInspectDesignFile } from '../utils/fileSignature.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, assertValidObjectId } from '../utils/apiError.js';

function getOwnerFilter(req) {
  if (req.user) {
    return { user: req.user._id };
  }
  const guestId = req.headers['x-guest-id'];
  if (typeof guestId === 'string' && guestId.trim().length >= 8) {
    return { guestId: guestId.trim() };
  }
  return null;
}

function assertDesignAccess(design, req) {
  if (req.user?.role === 'admin') return;
  if (req.user && design.user && design.user.toString() === req.user._id.toString()) return;
  const guestId = req.headers['x-guest-id'];
  if (guestId && design.guestId && design.guestId === guestId.trim()) return;
  throw new AppError('Forbidden: you do not own this design', 403);
}

export const uploadDesign = asyncHandler(async (req, res) => {
  const owner = getOwnerFilter(req);
  if (!owner) {
    throw new AppError('Authentication or valid guest session is required to upload a design', 401);
  }

  const inspected = validateAndInspectDesignFile(req.file);
  const saved = await localPrivateStorage.saveFile({
    buffer: inspected.buffer,
    extension: inspected.extension,
  });

  const {
    productId = null,
    placement = 'Front Center',
    printMethod = 'DTF High-Def',
    notes = '',
    transformX = 0,
    transformY = 0,
    transformScale = 1,
    transformRotation = 0,
  } = req.body || {};

  if (productId) {
    assertValidObjectId(productId, 'product ID');
  }

  const design = await CustomDesign.create({
    ...owner,
    originalFilename: req.file.originalname.slice(0, 255),
    storedFilename: saved.storedFilename,
    mimeType: inspected.mimeType,
    fileSize: inspected.buffer.length,
    storageKey: saved.storageKey,
    sha256: saved.sha256,
    associatedProduct: productId || null,
    placement,
    printMethod,
    transform: {
      x: Number(transformX) || 0,
      y: Number(transformY) || 0,
      scale: Number(transformScale) || 1,
      rotation: Number(transformRotation) || 0,
    },
    notes: String(notes || '').slice(0, 500),
  });

  res.status(201).json({
    success: true,
    message: 'Original design uploaded and preserved securely',
    data: { design },
  });
});

export const listMyDesigns = asyncHandler(async (req, res) => {
  const designs = await CustomDesign.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    data: { items: designs },
  });
});

export const getDesignById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'design ID');
  const design = await CustomDesign.findById(req.params.id);
  if (!design) {
    throw new AppError('Design not found', 404);
  }
  assertDesignAccess(design, req);
  res.status(200).json({
    success: true,
    data: { design },
  });
});

export const downloadDesignFile = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'design ID');
  const design = await CustomDesign.findById(req.params.id);
  if (!design) {
    throw new AppError('Design not found', 404);
  }
  assertDesignAccess(design, req);

  const fileBuffer = await localPrivateStorage.readFile(design.storageKey);
  res.setHeader('Content-Type', design.mimeType);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${design.originalFilename.replace(/"/g, '')}"`
  );
  res.send(fileBuffer);
});

export const deleteDesign = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'design ID');
  const design = await CustomDesign.findById(req.params.id);
  if (!design) {
    throw new AppError('Design not found', 404);
  }
  assertDesignAccess(design, req);

  if (design.order) {
    throw new AppError('Cannot delete a design linked to an order', 409);
  }

  await localPrivateStorage.deleteFile(design.storageKey);
  await design.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Design deleted successfully',
  });
});
