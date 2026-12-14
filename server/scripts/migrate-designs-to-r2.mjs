import crypto from 'node:crypto';
import { connectDatabase, disconnectDatabase } from '../src/database/connection.js';
import { env } from '../src/config/environment.js';
import CustomDesign from '../src/models/CustomDesign.js';
import { localPrivateStorage } from '../src/storage/providers/localPrivateStorage.js';
import { s3PrivateStorage } from '../src/storage/providers/s3PrivateStorage.js';

const isDryRun = process.argv.includes('--dry-run');

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

async function runMigration() {
  const dbResult = await connectDatabase();
  if (!dbResult.connected) {
    throw new Error(`MongoDB connection failed: ${dbResult.reason}`);
  }

  if (!isDryRun && !env.storage.isConfigured) {
    throw new Error(
      'Cloudflare R2 credentials are not configured in server/.env. Set R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY (or pass --dry-run).'
    );
  }

  const designs = await CustomDesign.find().sort({ createdAt: 1 });
  console.log(`Found ${designs.length} CustomDesign documents (dryRun=${isDryRun}).`);

  let migratedCount = 0;
  let alreadyOnR2Count = 0;
  let verifiedDryRunCount = 0;

  for (const design of designs) {
    if (design.storageProvider === 'r2') {
      alreadyOnR2Count += 1;
      console.log(`[SKIP] ${design._id} (${design.originalFilename}) already on r2 (${design.storageKey})`);
      continue;
    }

    const localBuffer = await localPrivateStorage.readFile(design.storageKey);
    const localHash = sha256Hex(localBuffer);

    if (localHash !== design.sha256) {
      throw new Error(
        `SHA-256 mismatch on local file for design ${design._id}: expected=${design.sha256}, actual=${localHash}`
      );
    }

    if (isDryRun) {
      verifiedDryRunCount += 1;
      console.log(
        `[DRY-RUN OK] ${design._id} (${design.originalFilename}) | bytes=${localBuffer.length} | sha256=${localHash}`
      );
      continue;
    }

    const targetKey = `private-designs/${design.storedFilename}`;
    const uploaded = await s3PrivateStorage.saveFile({
      buffer: localBuffer,
      extension: '',
      mimeType: design.mimeType,
      storageKey: targetKey,
    });

    if (uploaded.sha256 !== design.sha256) {
      throw new Error(`Uploaded SHA-256 mismatch for design ${design._id}`);
    }

    // Read back exact object from R2 and verify bit-for-bit SHA-256 integrity
    const r2ReadbackBuffer = await s3PrivateStorage.readFile(uploaded.storageKey);
    const r2Hash = sha256Hex(r2ReadbackBuffer);
    if (r2Hash !== design.sha256 || r2ReadbackBuffer.length !== localBuffer.length) {
      throw new Error(
        `Post-upload R2 verification failed for ${design._id}: r2Hash=${r2Hash}, expected=${design.sha256}`
      );
    }

    design.storageKey = uploaded.storageKey;
    design.storageProvider = 'r2';
    await design.save();
    migratedCount += 1;

    console.log(
      `[MIGRATED] ${design._id} (${design.originalFilename}) -> ${uploaded.storageKey} | sha256=${r2Hash} verified`
    );
  }

  console.log(
    JSON.stringify(
      {
        dryRun: isDryRun,
        totalDesigns: designs.length,
        alreadyOnR2: alreadyOnR2Count,
        verifiedDryRun: verifiedDryRunCount,
        migrated: migratedCount,
        localBackupsPreserved: true,
      },
      null,
      2
    )
  );
}

try {
  await runMigration();
} finally {
  await disconnectDatabase();
}
