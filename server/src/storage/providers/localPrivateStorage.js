import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { AppError } from '../../utils/apiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRIVATE_STORAGE_ROOT = path.resolve(__dirname, '../../../storage/private-designs');

async function ensureStorageRoot() {
  await fs.mkdir(PRIVATE_STORAGE_ROOT, { recursive: true });
}

function resolveSafeKey(storageKey) {
  const safeName = path.basename(String(storageKey || ''));
  const resolved = path.resolve(PRIVATE_STORAGE_ROOT, safeName);
  if (!resolved.startsWith(PRIVATE_STORAGE_ROOT + path.sep) && resolved !== PRIVATE_STORAGE_ROOT) {
    throw new AppError('Invalid storage key', 400);
  }
  return resolved;
}

export const localPrivateStorage = {
  providerName: 'local-private',

  async saveFile({ buffer, extension }) {
    await ensureStorageRoot();
    const storedFilename = `${crypto.randomUUID()}${extension}`;
    const filePath = resolveSafeKey(storedFilename);
    await fs.writeFile(filePath, buffer, { flag: 'wx' });

    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    return {
      storedFilename,
      storageKey: storedFilename,
      sha256,
    };
  },

  async readFile(storageKey) {
    const filePath = resolveSafeKey(storageKey);
    return fs.readFile(filePath);
  },

  async deleteFile(storageKey) {
    const filePath = resolveSafeKey(storageKey);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  },
};
