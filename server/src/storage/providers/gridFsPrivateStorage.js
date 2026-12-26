import crypto from 'node:crypto';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import mongoose from 'mongoose';
import { AppError } from '../../utils/apiError.js';

const BUCKET_NAME = 'designFiles';
const MAX_BYTES = 20 * 1024 * 1024;

function toObjectId(value) {
  if (value && typeof value.toHexString === 'function') return value;
  if (!mongoose.Types.ObjectId.isValid(value)) throw new AppError('Invalid GridFS file ID', 400);
  return new mongoose.Types.ObjectId(value);
}

export function createGridFsPrivateStorage({
  connection = mongoose.connection,
  bucketName = BUCKET_NAME,
  maxFileBytes = MAX_BYTES,
} = {}) {
  let bucket;
  let bucketDb;

  function getBucket() {
    if (connection.readyState !== 1 || !connection.db) {
      throw new AppError('MongoDB connection is not available for GridFS storage', 503);
    }
    if (!bucket || bucketDb !== connection.db) {
      bucket = new mongoose.mongo.GridFSBucket(connection.db, { bucketName });
      bucketDb = connection.db;
    }
    return bucket;
  }

  async function getFileMetadata(storageId) {
    const id = toObjectId(storageId);
    getBucket();
    const file = await connection.db.collection(`${bucketName}.files`).findOne({ _id: id });
    if (!file) throw new AppError('Design file not found in GridFS', 404);
    return {
      id: file._id,
      filename: file.filename,
      contentLength: Number(file.length || 0),
      contentType: file.metadata?.contentType || file.metadata?.mimeType || 'application/octet-stream',
      sha256: file.metadata?.sha256 || '',
    };
  }

  async function saveFile({
    buffer,
    stream,
    extension = '',
    mimeType = 'application/octet-stream',
    originalFilename = 'design',
  }) {
    if (!buffer && !stream) throw new AppError('Design file is required', 400);
    if (buffer && (!Buffer.isBuffer(buffer) || buffer.length === 0)) {
      throw new AppError('Design file is required', 400);
    }
    if (buffer && buffer.length > maxFileBytes) throw new AppError('File exceeds the 20 MB limit.', 400);

    const storedFilename = `${crypto.randomUUID()}${String(extension).toLowerCase()}`;
    const upload = getBucket().openUploadStream(String(originalFilename || 'design').slice(0, 255), {
      contentType: mimeType,
      metadata: { contentType: mimeType, mimeType, storedFilename },
    });
    const digest = crypto.createHash('sha256');
    let totalBytes = 0;
    const inspector = new Transform({
      transform(chunk, _encoding, callback) {
        totalBytes += chunk.length;
        if (totalBytes > maxFileBytes) {
          callback(new AppError('File exceeds the 20 MB limit.', 400));
          return;
        }
        digest.update(chunk);
        callback(null, chunk);
      },
    });

    try {
      await pipeline(stream || Readable.from([buffer]), inspector, upload);
      if (!totalBytes) throw new AppError('Design file is required', 400);
      const sha256 = digest.digest('hex');
      const result = await connection.db.collection(`${bucketName}.files`).updateOne(
        { _id: upload.id },
        { $set: { 'metadata.sha256': sha256 } }
      );
      if (result.matchedCount !== 1) throw new AppError('GridFS upload metadata could not be finalized', 500);
      return {
        storedFilename,
        storageKey: upload.id.toString(),
        storageId: upload.id,
        sha256,
      };
    } catch (error) {
      try {
        if (!upload.state?.streamEnd && !upload.state?.aborted) await upload.abort();
        await connection.db.collection(`${bucketName}.chunks`).deleteMany({ files_id: upload.id });
        await connection.db.collection(`${bucketName}.files`).deleteOne({ _id: upload.id });
      } catch (cleanupError) {
        throw new AppError(`GridFS upload failed and cleanup failed: ${cleanupError.message}`, 500);
      }
      throw error;
    }
  }

  async function verifyFile(storageId, expectedSha256) {
    const metadata = await getFileMetadata(storageId);
    const digest = crypto.createHash('sha256');
    let totalBytes = 0;
    for await (const chunk of getBucket().openDownloadStream(metadata.id)) {
      totalBytes += chunk.length;
      if (totalBytes > maxFileBytes) throw new AppError('Stored design exceeds the 20 MB limit', 500);
      digest.update(chunk);
    }
    const actualSha256 = digest.digest('hex');
    if (
      totalBytes !== metadata.contentLength ||
      !expectedSha256 ||
      actualSha256 !== expectedSha256 ||
      (metadata.sha256 && actualSha256 !== metadata.sha256)
    ) {
      throw new AppError('Stored design integrity check failed', 500);
    }
    return metadata;
  }

  async function readFile(storageId) {
    const chunks = [];
    let totalBytes = 0;
    for await (const chunk of getBucket().openDownloadStream(toObjectId(storageId))) {
      totalBytes += chunk.length;
      if (totalBytes > maxFileBytes) throw new AppError('Stored design exceeds the 20 MB limit', 500);
      chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks, totalBytes);
  }

  return {
    providerName: 'gridfs',
    supportsPresignedUpload: false,
    saveFile,
    getFileMetadata,
    headFile: getFileMetadata,
    verifyFile,
    readFile,
    createReadStream(storageId) {
      return getBucket().openDownloadStream(toObjectId(storageId));
    },
    async deleteFile(storageId) {
      const metadata = await getFileMetadata(storageId);
      await getBucket().delete(metadata.id);
    },
  };
}

export const gridFsPrivateStorage = createGridFsPrivateStorage();
