import crypto from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import CustomDesign from '../models/CustomDesign.js';
import { env } from '../config/environment.js';
import {
  getActiveStorageProvider,
  getStorageProviderByName,
} from '../storage/designStorage.js';
import {
  MIME_EXTENSION_MAP,
  inspectDesignBuffer,
  validateAndInspectDesignFile,
} from '../utils/fileSignature.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, assertValidObjectId } from '../utils/apiError.js';

export const MAX_DESIGN_BYTES = 20 * 1024 * 1024;
const DIRECT_STREAM_LIMIT_BYTES = 4 * 1024 * 1024;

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

function getOwnerKey(owner) {
  if (owner?.user) return `user:${owner.user.toString()}`;
  if (owner?.guestId) return `guest:${owner.guestId}`;
  return '';
}

export function signPresignPayload(payload) {
  const secret = env.jwtSecret || env.cookieSecret || 'carpe-diem-presign';
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyPresignPayload(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    throw new AppError('Invalid presign verification token', 400);
  }
  const [encoded, providedSig] = token.split('.');
  const secret = env.jwtSecret || env.cookieSecret || 'carpe-diem-presign';
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');

  const sigBufA = Buffer.from(providedSig || '', 'utf8');
  const sigBufB = Buffer.from(expectedSig, 'utf8');
  if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
    throw new AppError('Invalid presign token signature', 403);
  }

  const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  if (!parsed?.exp || Date.now() > Number(parsed.exp)) {
    throw new AppError('Presigned upload session expired. Please retry upload.', 410);
  }
  return parsed;
}

function assertDesignAccess(design, req) {
  if (req.user?.role === 'admin') return;
  if (req.user && design.user && design.user.toString() === req.user._id.toString()) return;
  const guestId = req.headers['x-guest-id'];
  if (guestId && design.guestId && design.guestId === guestId.trim()) return;
  throw new AppError('Forbidden: you do not own this design', 403);
}

export function resolveDesignStorage(design) {
  const inferred =
    design.storageProvider ||
    (String(design.storageKey || '').startsWith('private-designs/') ? 'r2' : 'local-private');
  return getStorageProviderByName(inferred);
}

export async function sendSecureDesignDownload(design, res) {
  const storage = resolveDesignStorage(design);
  const safeFilename = String(design.originalFilename || 'design').replace(/"/g, '');

  if (storage.providerName === 'gridfs') {
    const storageId = design.storageId || design.storageKey;
    const file = await storage.verifyFile(storageId, design.sha256);
    if (Number(design.fileSize) !== file.contentLength) {
      throw new AppError('Stored design integrity check failed', 500);
    }
    res.setHeader('Content-Type', design.mimeType || file.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Content-Length', String(file.contentLength));
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
    try {
      await pipeline(storage.createReadStream(storageId), res);
    } catch (error) {
      if (res.headersSent) {
        res.destroy(error);
        return;
      }
      throw error;
    }
    return;
  }

  if (
    typeof storage.createPresignedDownloadUrl === 'function' &&
    Number(design.fileSize || 0) > DIRECT_STREAM_LIMIT_BYTES
  ) {
    const signedUrl = await storage.createPresignedDownloadUrl({
      storageKey: design.storageKey,
      filename: safeFilename,
      mimeType: design.mimeType,
      expiresInSeconds: 60,
    });
    res.setHeader('Cache-Control', 'no-store');
    return res.redirect(302, signedUrl);
  }

  const fileBuffer = await storage.readFile(design.storageKey);
  if (design.sha256) {
    const actualHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    if (actualHash !== design.sha256) {
      throw new AppError('Stored design integrity check failed', 500);
    }
  }

  res.setHeader('Content-Type', design.mimeType);
  res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
  return res.send(fileBuffer);
}

export async function finalizePresignedDesignObject({
  storage,
  ticket,
  owner,
  originalFilename,
  productId = null,
  placement = 'Front Center',
  printMethod = 'DTF High-Def',
  notes = '',
  transformX = 0,
  transformY = 0,
  transformScale = 1,
  transformRotation = 0,
  designModel = CustomDesign,
}) {
  if (ticket.ownerKey !== getOwnerKey(owner)) {
    throw new AppError('Forbidden: upload session belongs to a different user', 403);
  }

  if (productId) {
    assertValidObjectId(productId, 'product ID');
  }

  if (ticket.ticketId) {
    const alreadyFinalized = await designModel.exists({ uploadTicketId: ticket.ticketId });
    if (alreadyFinalized) {
      throw new AppError('Design upload has already been finalized', 409);
    }
  }

  // 1. Inspect object metadata via headFile BEFORE reading bytes into memory
  if (typeof storage.headFile === 'function') {
    let headMeta;
    try {
      headMeta = await storage.headFile(ticket.storageKey);
    } catch (_err) {
      throw new AppError('Uploaded object was not found in R2 storage', 404);
    }

    if (
      !Number.isFinite(headMeta?.contentLength) ||
      headMeta.contentLength <= 0 ||
      headMeta.contentLength > MAX_DESIGN_BYTES
    ) {
      await storage.deleteFile(ticket.storageKey).catch(() => {});
      throw new AppError('Uploaded file is empty or exceeds the 20 MB limit.', 400);
    }
  }

  let rawBuffer;
  try {
    rawBuffer = await storage.readFile(ticket.storageKey);
  } catch (_err) {
    throw new AppError('Uploaded object was not found in R2 storage', 404);
  }

  if (!rawBuffer || rawBuffer.length === 0 || rawBuffer.length > MAX_DESIGN_BYTES) {
    await storage.deleteFile(ticket.storageKey).catch(() => {});
    throw new AppError('Uploaded file is empty or exceeds the 20 MB limit.', 400);
  }

  // 2. Validate file magic bytes / SVG safety WITHOUT modifying original bytes
  let inspected;
  try {
    inspected = inspectDesignBuffer({ buffer: rawBuffer, mimeType: ticket.mimeType });
  } catch (err) {
    await storage.deleteFile(ticket.storageKey).catch(() => {});
    throw err;
  }

  // 3. Promote untouched original bytes from staging key to an immutable final key
  //    so the caller's staging presigned PUT URL can never alter the finalized object.
  const promoted = await storage.saveFile({
    buffer: inspected.buffer,
    extension: inspected.extension,
    mimeType: inspected.mimeType,
  });

  // Best-effort cleanup of single-use staging object
  if (promoted.storageKey !== ticket.storageKey) {
    await storage.deleteFile(ticket.storageKey).catch(() => {});
  }

  const design = await designModel.create({
    ...owner,
    originalFilename: String(originalFilename || ticket.originalFilename || 'design').slice(0, 255),
    storedFilename: promoted.storedFilename,
    mimeType: inspected.mimeType,
    fileSize: inspected.buffer.length,
    storageKey: promoted.storageKey,
    storageId: promoted.storageId || null,
    storageProvider: storage.providerName,
    uploadTicketId: ticket.ticketId || null,
    sha256: promoted.sha256,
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

  return design;
}

export const createPresignedDesignUpload = asyncHandler(async (req, res) => {
  const owner = getOwnerFilter(req);
  if (!owner) {
    throw new AppError('Authentication or valid guest session is required to upload a design', 401);
  }

  const { mimeType, fileSize, originalFilename = 'design' } = req.body || {};
  const extension = MIME_EXTENSION_MAP[mimeType];
  if (!extension) {
    throw new AppError(
      'Unsupported file format. Allowed formats: PDF, PNG, JPG, WEBP, SVG.',
      400
    );
  }

  const numericSize = Number(fileSize);
  if (!Number.isFinite(numericSize) || numericSize <= 0) {
    throw new AppError('Valid fileSize is required', 400);
  }
  if (numericSize > MAX_DESIGN_BYTES) {
    throw new AppError('File exceeds the 20 MB limit.', 400);
  }

  const storage = getActiveStorageProvider();
  if (!storage.supportsPresignedUpload || typeof storage.createPresignedUpload !== 'function') {
    return res.status(200).json({
      success: true,
      data: {
        mode: 'proxy',
        maxProxySizeBytes: MAX_DESIGN_BYTES,
      },
    });
  }

  const presigned = await storage.createPresignedUpload({
    extension,
    mimeType,
  });

  const ticketId = crypto.randomUUID();
  const presignToken = signPresignPayload({
    ticketId,
    storageKey: presigned.storageKey,
    storedFilename: presigned.storedFilename,
    storageProvider: storage.providerName,
    ownerKey: getOwnerKey(owner),
    mimeType,
    originalFilename: String(originalFilename || 'design').slice(0, 255),
    exp: Date.now() + Math.max(60, Number(presigned.expiresIn || 120)) * 1000,
  });

  return res.status(200).json({
    success: true,
    data: {
      mode: 'presigned',
      ...presigned,
      presignToken,
    },
  });
});

export const completePresignedDesignUpload = asyncHandler(async (req, res) => {
  const owner = getOwnerFilter(req);
  if (!owner) {
    throw new AppError('Authentication or valid guest session is required to upload a design', 401);
  }

  const {
    presignToken,
    originalFilename,
    productId = null,
    placement = 'Front Center',
    printMethod = 'DTF High-Def',
    notes = '',
    transformX = 0,
    transformY = 0,
    transformScale = 1,
    transformRotation = 0,
  } = req.body || {};

  const ticket = verifyPresignPayload(presignToken);
  const storage = getStorageProviderByName(ticket.storageProvider);

  const design = await finalizePresignedDesignObject({
    storage,
    ticket,
    owner,
    originalFilename,
    productId,
    placement,
    printMethod,
    notes,
    transformX,
    transformY,
    transformScale,
    transformRotation,
  });

  res.status(201).json({
    success: true,
    message: 'Original design uploaded and preserved securely',
    data: { design },
  });
});

export const uploadDesign = asyncHandler(async (req, res) => {
  const owner = getOwnerFilter(req);
  if (!owner) {
    throw new AppError('Authentication or valid guest session is required to upload a design', 401);
  }

  const inspected = validateAndInspectDesignFile(req.file);
  const storage = getActiveStorageProvider();
  const saved = await storage.saveFile({
    buffer: inspected.buffer,
    extension: inspected.extension,
    mimeType: inspected.mimeType,
    originalFilename: req.file.originalname,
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

  let design;
  try {
    design = await CustomDesign.create({
    ...owner,
    originalFilename: req.file.originalname.slice(0, 255),
    storedFilename: saved.storedFilename,
    mimeType: inspected.mimeType,
    fileSize: inspected.buffer.length,
    storageKey: saved.storageKey,
    storageId: saved.storageId || null,
    storageProvider: storage.providerName,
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
  } catch (error) {
    if (storage.providerName === 'gridfs') {
      await storage.deleteFile(saved.storageId).catch(() => {});
    }
    throw error;
  }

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
  await sendSecureDesignDownload(design, res);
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

  const storage = resolveDesignStorage(design);
  await storage.deleteFile(
    design.storageProvider === 'gridfs' ? design.storageId || design.storageKey : design.storageKey
  );
  await design.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Design deleted successfully',
  });
});
