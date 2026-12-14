import { env } from '../config/environment.js';
import { AppError } from '../utils/apiError.js';
import { localPrivateStorage } from './providers/localPrivateStorage.js';
import { s3PrivateStorage } from './providers/s3PrivateStorage.js';

export const TEMP_STORAGE_UNAVAILABLE_MESSAGE =
  'Custom design uploads and downloads are temporarily unavailable while Cloudflare R2 cloud storage is being configured. All other storefront features remain active.';

const PROVIDERS = {
  'local-private': localPrivateStorage,
  'vercel-tmp-ephemeral': localPrivateStorage,
  local: localPrivateStorage,
  r2: s3PrivateStorage,
  s3: s3PrivateStorage,
};

export function isProductionStorageDisabled() {
  return (env.isVercel || env.nodeEnv === 'production') && !env.storage.isConfigured;
}

export function getActiveStorageProvider() {
  if (isProductionStorageDisabled()) {
    throw new AppError(TEMP_STORAGE_UNAVAILABLE_MESSAGE, 503, { expose: true });
  }

  const requested = String(env.storageProvider || '').trim().toLowerCase();
  if (requested === 'r2' || requested === 's3') {
    return env.storage.isConfigured ? s3PrivateStorage : localPrivateStorage;
  }

  return localPrivateStorage;
}

export function getStorageProviderByName(providerName) {
  if (isProductionStorageDisabled()) {
    throw new AppError(TEMP_STORAGE_UNAVAILABLE_MESSAGE, 503, { expose: true });
  }

  if (!providerName) {
    return env.storage.isConfigured ? s3PrivateStorage : localPrivateStorage;
  }
  const normalized = String(providerName).trim().toLowerCase();
  return PROVIDERS[normalized] || localPrivateStorage;
}
