import crypto from 'node:crypto';
import path from 'node:path';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../../config/environment.js';
import { AppError } from '../../utils/apiError.js';

const KEY_PREFIX = 'private-designs/';

function normalizeStorageKey(rawKey) {
  const cleaned = String(rawKey || '').trim().replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..')) {
    throw new AppError('Invalid R2 storage key', 400);
  }
  const base = path.posix.basename(cleaned);
  if (!base || base === '.' || base === '..') {
    throw new AppError('Invalid R2 storage key', 400);
  }
  return cleaned.startsWith(KEY_PREFIX) ? cleaned : `${KEY_PREFIX}${base}`;
}

export function createS3PrivateStorage(customConfig = null, customClient = null) {
  const cfg = customConfig || env.storage;
  let client = customClient;

  function ensureClient() {
    if (client) return client;
    if (!cfg?.endpoint || !cfg?.bucket || !cfg?.accessKeyId || !cfg?.secretAccessKey) {
      throw new AppError(
        'Cloudflare R2 storage is not configured. Set R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY.',
        503
      );
    }
    client = new S3Client({
      region: cfg.region || 'auto',
      endpoint: cfg.endpoint,
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      credentials: {
        accessKeyId: cfg.accessKeyId,
        secretAccessKey: cfg.secretAccessKey,
      },
    });
    return client;
  }

  return {
    providerName: 'r2',
    supportsPresignedUpload: true,
    isConfigured: Boolean(
      cfg?.endpoint && cfg?.bucket && cfg?.accessKeyId && cfg?.secretAccessKey
    ),

    async saveFile({ buffer, extension, mimeType = 'application/octet-stream', storageKey: targetKey = null }) {
      const s3 = ensureClient();
      const storedFilename = targetKey
        ? path.posix.basename(String(targetKey))
        : `${crypto.randomUUID()}${extension}`;
      const storageKey = targetKey ? normalizeStorageKey(targetKey) : `${KEY_PREFIX}${storedFilename}`;
      const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

      await s3.send(
        new PutObjectCommand({
          Bucket: cfg.bucket,
          Key: storageKey,
          Body: buffer,
          ContentType: mimeType,
          ContentLength: buffer.length,
          Metadata: {
            sha256,
          },
        })
      );

      return {
        storedFilename,
        storageKey,
        sha256,
      };
    },

    async createPresignedUpload({ extension, mimeType, expiresInSeconds }) {
      const s3 = ensureClient();
      const stagingFilename = `staging-${crypto.randomUUID()}${extension}`;
      const storageKey = `${KEY_PREFIX}${stagingFilename}`;
      const ttl = Number(expiresInSeconds) || cfg.presignTtlSeconds || 120;

      const command = new PutObjectCommand({
        Bucket: cfg.bucket,
        Key: storageKey,
        ContentType: mimeType,
      });

      const uploadUrl = await getSignedUrl(s3, command, { expiresIn: ttl });

      return {
        uploadUrl,
        method: 'PUT',
        storageKey,
        storedFilename: stagingFilename,
        expiresIn: ttl,
        requiredHeaders: {
          'Content-Type': mimeType,
        },
      };
    },

    async createPresignedDownloadUrl({
      storageKey,
      filename,
      mimeType = 'application/octet-stream',
      expiresInSeconds = 60,
    }) {
      const s3 = ensureClient();
      const resolvedKey = normalizeStorageKey(storageKey);
      const safeFilename = String(filename || 'design').replace(/"/g, '');

      const command = new GetObjectCommand({
        Bucket: cfg.bucket,
        Key: resolvedKey,
        ResponseContentType: mimeType,
        ResponseContentDisposition: `attachment; filename="${safeFilename}"`,
      });

      return getSignedUrl(s3, command, { expiresIn: expiresInSeconds });
    },

    async headFile(storageKey) {
      const s3 = ensureClient();
      const resolvedKey = normalizeStorageKey(storageKey);
      const res = await s3.send(
        new HeadObjectCommand({
          Bucket: cfg.bucket,
          Key: resolvedKey,
        })
      );
      return {
        contentLength: Number(res.ContentLength || 0),
        contentType: res.ContentType || 'application/octet-stream',
        etag: res.ETag || '',
        sha256: res.Metadata?.sha256 || '',
      };
    },

    async readFile(storageKey) {
      const s3 = ensureClient();
      const resolvedKey = normalizeStorageKey(storageKey);
      const res = await s3.send(
        new GetObjectCommand({
          Bucket: cfg.bucket,
          Key: resolvedKey,
        })
      );
      if (!res.Body) {
        throw new AppError('Design file body missing in R2', 404);
      }
      const bytes = await res.Body.transformToByteArray();
      return Buffer.from(bytes);
    },

    async deleteFile(storageKey) {
      const s3 = ensureClient();
      const resolvedKey = normalizeStorageKey(storageKey);
      await s3.send(
        new DeleteObjectCommand({
          Bucket: cfg.bucket,
          Key: resolvedKey,
        })
      );
    },
  };
}

export const s3PrivateStorage = createS3PrivateStorage();
