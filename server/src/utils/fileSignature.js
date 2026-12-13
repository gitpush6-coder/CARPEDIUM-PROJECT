import { AppError } from './apiError.js';

const MIME_EXTENSION_MAP = {
  'application/pdf': '.pdf',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};

function isPdfBuffer(buf) {
  return buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';
}

function isPngBuffer(buf) {
  return (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  );
}

function isJpegBuffer(buf) {
  return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
}

function isWebpBuffer(buf) {
  return (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  );
}

function sanitizeSvgBuffer(buf) {
  const raw = buf.toString('utf8');
  if (!/<svg[\s>]/i.test(raw)) {
    throw new AppError('Invalid SVG file content', 400);
  }
  const cleaned = raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/javascript\s*:/gi, '');
  return Buffer.from(cleaned, 'utf8');
}

export function validateAndInspectDesignFile(file) {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new AppError('Design file is required', 400);
  }

  const mime = file.mimetype;
  if (!MIME_EXTENSION_MAP[mime]) {
    throw new AppError(
      'Unsupported file format. Allowed formats: PDF, PNG, JPG, WEBP, SVG.',
      400
    );
  }

  let finalBuffer = file.buffer;

  if (mime === 'application/pdf') {
    if (!isPdfBuffer(finalBuffer)) {
      throw new AppError('Invalid PDF file signature', 400);
    }
  } else if (mime === 'image/png') {
    if (!isPngBuffer(finalBuffer)) {
      throw new AppError('Invalid PNG file signature', 400);
    }
  } else if (mime === 'image/jpeg') {
    if (!isJpegBuffer(finalBuffer)) {
      throw new AppError('Invalid JPEG file signature', 400);
    }
  } else if (mime === 'image/webp') {
    if (!isWebpBuffer(finalBuffer)) {
      throw new AppError('Invalid WEBP file signature', 400);
    }
  } else if (mime === 'image/svg+xml') {
    finalBuffer = sanitizeSvgBuffer(finalBuffer);
  }

  return {
    buffer: finalBuffer,
    mimeType: mime,
    extension: MIME_EXTENSION_MAP[mime],
  };
}
