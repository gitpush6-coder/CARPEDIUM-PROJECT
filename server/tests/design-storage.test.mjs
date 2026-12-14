import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import CustomDesign from '../src/models/CustomDesign.js';
import { env } from '../src/config/environment.js';
import {
  TEMP_STORAGE_UNAVAILABLE_MESSAGE,
  getActiveStorageProvider,
  getStorageProviderByName,
  isProductionStorageDisabled,
} from '../src/storage/designStorage.js';
import { createS3PrivateStorage } from '../src/storage/providers/s3PrivateStorage.js';
import { inspectDesignBuffer } from '../src/utils/fileSignature.js';
import {
  MAX_DESIGN_BYTES,
  finalizePresignedDesignObject,
} from '../src/controllers/designController.js';

function createMockS3Client() {
  const objects = new Map();
  const sentCommands = [];

  const client = new S3Client({
    region: 'auto',
    endpoint: 'https://test-account.r2.cloudflarestorage.com',
    forcePathStyle: true,
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
    credentials: {
      accessKeyId: 'test-access-key',
      secretAccessKey: 'test-secret-key',
    },
  });

  client.send = async (command) => {
    sentCommands.push(command);
    if (command instanceof PutObjectCommand) {
      const buf = Buffer.from(command.input.Body);
      assert.equal(command.input.ACL, undefined, 'Bucket objects must never set public ACL');
      objects.set(`${command.input.Bucket}:${command.input.Key}`, {
        body: buf,
        contentType: command.input.ContentType,
        metadata: command.input.Metadata || {},
      });
      return { ETag: '"mock-etag"' };
    }
    if (command instanceof HeadObjectCommand) {
      const entry = objects.get(`${command.input.Bucket}:${command.input.Key}`);
      if (!entry) throw new Error('NoSuchKey');
      return {
        ContentLength: entry.body.length,
        ContentType: entry.contentType,
        Metadata: entry.metadata,
      };
    }
    if (command instanceof GetObjectCommand) {
      const entry = objects.get(`${command.input.Bucket}:${command.input.Key}`);
      if (!entry) throw new Error('NoSuchKey');
      return {
        Body: {
          async transformToByteArray() {
            return Uint8Array.from(entry.body);
          },
        },
      };
    }
    if (command instanceof DeleteObjectCommand) {
      objects.delete(`${command.input.Bucket}:${command.input.Key}`);
      return {};
    }
    throw new Error(`Unexpected S3 command: ${command.constructor.name}`);
  };

  return { objects, sentCommands, client };
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function createInMemoryDesignModel() {
  const rows = [];
  return {
    rows,
    async exists(filter) {
      return rows.some((row) =>
        Object.entries(filter).every(([k, v]) => String(row[k]) === String(v))
      );
    },
    async create(doc) {
      const created = { _id: new mongoose.Types.ObjectId(), ...doc };
      rows.push(created);
      return created;
    },
  };
}

async function runTests() {
  // 1. Test vercel-tmp-ephemeral enum + storage lookup compatibility
  const ephemeralDoc = new CustomDesign({
    originalFilename: 'artwork.pdf',
    storedFilename: 'sample.pdf',
    mimeType: 'application/pdf',
    fileSize: 1024,
    storageKey: 'sample.pdf',
    storageProvider: 'vercel-tmp-ephemeral',
    sha256: 'a'.repeat(64),
  });
  const schemaErr = ephemeralDoc.validateSync();
  assert.equal(schemaErr, undefined, 'CustomDesign must allow vercel-tmp-ephemeral without error');
  assert.ok(getStorageProviderByName('vercel-tmp-ephemeral'), 'Storage router must resolve vercel-tmp-ephemeral');

  // 2. Test exact PDF & PNG byte preservation + private ACL omission in R2 adapter
  const mock = createMockS3Client();
  const storage = createS3PrivateStorage(
    {
      endpoint: 'https://test-account.r2.cloudflarestorage.com',
      bucket: 'carpe-diem-private-designs',
      region: 'auto',
      accessKeyId: 'test-access-key',
      secretAccessKey: 'test-secret-key',
      presignTtlSeconds: 120,
    },
    mock.client
  );

  const samplePdfBytes = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n', 'binary');
  const expectedHash = sha256(samplePdfBytes);

  const saved = await storage.saveFile({
    buffer: samplePdfBytes,
    extension: '.pdf',
    mimeType: 'application/pdf',
  });
  assert.match(saved.storageKey, /^private-designs\/[a-f0-9-]+\.pdf$/);
  assert.equal(saved.sha256, expectedHash);
  assert.equal(Buffer.compare(await storage.readFile(saved.storageKey), samplePdfBytes), 0);

  // 3. Presigned URLs target single-use staging keys & enforce attachment disposition on GET
  const presignedPut = await storage.createPresignedUpload({
    extension: '.pdf',
    mimeType: 'application/pdf',
  });
  assert.equal(presignedPut.method, 'PUT');
  assert.match(presignedPut.storageKey, /^private-designs\/staging-[a-f0-9-]+\.pdf$/);
  assert.ok(presignedPut.uploadUrl.includes('X-Amz-Signature='));

  const presignedGet = await storage.createPresignedDownloadUrl({
    storageKey: saved.storageKey,
    filename: 'customer-vector-print.pdf',
    mimeType: 'application/pdf',
    expiresInSeconds: 60,
  });
  assert.ok(presignedGet.includes('X-Amz-Signature='));
  assert.ok(presignedGet.includes('response-content-disposition='));

  // 4. Test headFile rejects & deletes oversized (> 20 MB) objects BEFORE readFile()
  let readCalledOnOversized = false;
  let deletedOversizedKey = null;
  const oversizedStorage = {
    providerName: 'r2',
    async headFile() {
      return { contentLength: MAX_DESIGN_BYTES + 1, contentType: 'application/pdf' };
    },
    async readFile() {
      readCalledOnOversized = true;
      return samplePdfBytes;
    },
    async deleteFile(k) {
      deletedOversizedKey = k;
    },
  };

  await assert.rejects(
    finalizePresignedDesignObject({
      storage: oversizedStorage,
      ticket: {
        ticketId: 'ticket-oversized-1',
        storageKey: 'private-designs/staging-oversized.pdf',
        mimeType: 'application/pdf',
        ownerKey: 'guest:guest_12345678',
      },
      owner: { guestId: 'guest_12345678' },
      designModel: createInMemoryDesignModel(),
    }),
    /exceeds the 20 MB limit/
  );
  assert.equal(readCalledOnOversized, false, 'readFile must never run if headFile exceeds 20 MB');
  assert.equal(deletedOversizedKey, 'private-designs/staging-oversized.pdf');

  // 5. Test staging -> immutable final key promotion + replay prevention against multiple PUTs
  const designModel = createInMemoryDesignModel();
  const bucketKey = `carpe-diem-private-designs:${presignedPut.storageKey}`;
  mock.objects.set(bucketKey, {
    body: samplePdfBytes,
    contentType: 'application/pdf',
    metadata: {},
  });

  const ticket = {
    ticketId: 'ticket-unique-001',
    storageKey: presignedPut.storageKey,
    storedFilename: presignedPut.storedFilename,
    storageProvider: 'r2',
    ownerKey: 'guest:guest_12345678',
    mimeType: 'application/pdf',
    originalFilename: 'artwork.pdf',
  };

  const finalizedDesign = await finalizePresignedDesignObject({
    storage,
    ticket,
    owner: { guestId: 'guest_12345678' },
    designModel,
  });

  assert.notEqual(
    finalizedDesign.storageKey,
    presignedPut.storageKey,
    'Finalized key must differ from presigned staging URL key'
  );
  assert.equal(mock.objects.has(bucketKey), false, 'Staging key must be deleted after promotion');
  assert.equal(finalizedDesign.sha256, expectedHash);

  // Simulate attacker performing a second PUT to the old staging presigned URL
  const tamperedBytes = Buffer.from('%PDF-1.7\n%tampered-payload', 'binary');
  mock.objects.set(bucketKey, {
    body: tamperedBytes,
    contentType: 'application/pdf',
    metadata: {},
  });

  // Finalized R2 object remains completely unchanged
  const finalObjectBytes = await storage.readFile(finalizedDesign.storageKey);
  assert.equal(Buffer.compare(finalObjectBytes, samplePdfBytes), 0);

  // Replaying presignToken must return 409 Conflict
  await assert.rejects(
    finalizePresignedDesignObject({
      storage,
      ticket,
      owner: { guestId: 'guest_12345678' },
      designModel,
    }),
    /already been finalized/
  );

  // 6. Test original SVG byte preservation + rejection of unsafe SVG without mutation
  const cleanSvg = Buffer.from(
    '<!-- Studio Export -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#000"/></svg>',
    'utf8'
  );
  const svgCheck = inspectDesignBuffer({ buffer: cleanSvg, mimeType: 'image/svg+xml' });
  assert.equal(Buffer.compare(svgCheck.buffer, cleanSvg), 0, 'Original SVG bytes must be preserved exactly');

  const dirtySvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>bad()</script><rect width="10" height="10"/></svg>');
  assert.throws(() => {
    inspectDesignBuffer({ buffer: dirtySvg, mimeType: 'image/svg+xml' });
  }, /disallowed active script/);

  // 7. Verify production storage safety guard blocks local/tmp storage when R2 is unconfigured
  const prevNodeEnv = env.nodeEnv;
  const prevIsVercel = env.isVercel;
  const prevConfigured = env.storage.isConfigured;
  try {
    env.nodeEnv = 'production';
    env.isVercel = true;
    env.storage.isConfigured = false;
    assert.equal(isProductionStorageDisabled(), true);
    assert.throws(
      () => getActiveStorageProvider(),
      (err) => err?.statusCode === 503 && err?.message === TEMP_STORAGE_UNAVAILABLE_MESSAGE
    );
  } finally {
    env.nodeEnv = prevNodeEnv;
    env.isVercel = prevIsVercel;
    env.storage.isConfigured = prevConfigured;
  }

  // 8. Verify all 4 preserved local backup files remain intact on disk
  const localDir = path.resolve(process.cwd(), 'storage/private-designs');
  const localFiles = await fs.readdir(localDir);
  assert.ok(localFiles.length >= 4, `Expected >=4 preserved local backup files, found ${localFiles.length}`);

  console.log(`ALL R2 SECURITY & STORAGE TESTS PASSED (8 suites, ${localFiles.length} local backup files preserved)`);
}

await runTests();
