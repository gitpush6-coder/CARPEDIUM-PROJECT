import { env } from '../config/environment.js';
import { localPrivateStorage } from './providers/localPrivateStorage.js';
import { s3PrivateStorage } from './providers/s3PrivateStorage.js';
import { gridFsPrivateStorage } from './providers/gridFsPrivateStorage.js';

export const TEMP_STORAGE_UNAVAILABLE_MESSAGE =
  'Custom design uploads and downloads are temporarily unavailable while Cloudflare R2 cloud storage is being configured. All other storefront features remain active.';

const PROVIDERS = {
  'local-private': localPrivateStorage,
  'vercel-tmp-ephemeral': localPrivateStorage,
  local: localPrivateStorage,
  r2: s3PrivateStorage,
  s3: s3PrivateStorage,
  gridfs: gridFsPrivateStorage,
};

export function isProductionStorageDisabled() {
  const requested = String(env.storageProvider || '').trim().toLowerCase();
  return (
    (env.isVercel || env.nodeEnv === 'production') &&
    (requested === 'r2' || requested === 's3') &&
    !env.storage.isConfigured
  );
}

export function getActiveStorageProvider() {
  return gridFsPrivateStorage;
}

export function getStorageProviderByName(providerName) {
  const normalized = String(providerName || '').trim().toLowerCase();
  if (normalized === 'gridfs') return gridFsPrivateStorage;

  if (!providerName) {
    return gridFsPrivateStorage;
  }
  return PROVIDERS[normalized] || localPrivateStorage;
}
