import { AppError } from './apiError.js';

export const MIME_EXTENSION_MAP = {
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

function validateSvgBuffer(buf) {
  const raw = buf.toString('utf8');
  if (!/<svg[\s>]/i.test(raw)) {
    throw new AppError('Invalid SVG file content', 400);
  }
  if (
    /<script[\s>]/i.test(raw) ||
    /\son[a-z]+\s*=\s*['"]/i.test(raw) ||
    /javascript\s*:/i.test(raw)
  ) {
    throw new AppError(
      'SVG contains disallowed active script content. Export as a clean vector SVG or PDF.',
      400
    );
  }
}

export function inspectDesignBuffer({ buffer, mimeType }) {
  if (!buffer || buffer.length === 0) {
    throw new AppError('Design file is required', 400);
  }

  if (!MIME_EXTENSION_MAP[mimeType]) {
    throw new AppError(
      'Unsupported file format. Allowed formats: PDF, PNG, JPG, WEBP, SVG.',
      400
    );
  }

  if (mimeType === 'application/pdf') {
    if (!isPdfBuffer(buffer)) {
      throw new AppError('Invalid PDF file signature', 400);
    }
  } else if (mimeType === 'image/png') {
    if (!isPngBuffer(buffer)) {
      throw new AppError('Invalid PNG file signature', 400);
    }
  } else if (mimeType === 'image/jpeg') {
    if (!isJpegBuffer(buffer)) {
      throw new AppError('Invalid JPEG file signature', 400);
    }
  } else if (mimeType === 'image/webp') {
    if (!isWebpBuffer(buffer)) {
      throw new AppError('Invalid WEBP file signature', 400);
    }
  } else if (mimeType === 'image/svg+xml') {
    validateSvgBuffer(buffer);
  }

  return {
    buffer,
    mimeType,
    extension: MIME_EXTENSION_MAP[mimeType],
  };
}

export function validateAndInspectDesignFile(file) {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new AppError('Design file is required', 400);
  }

  return inspectDesignBuffer({
    buffer: file.buffer,
    mimeType: file.mimetype,
  });
}
