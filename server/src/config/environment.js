import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverEnvPath = path.resolve(__dirname, '../../.env');

dotenv.config({ path: serverEnvPath });
dotenv.config();

function normalizeOrigin(origin) {
  return String(origin || '').trim().replace(/\/+$/, '');
}

function parseAllowedOrigins() {
  const candidates = [
    process.env.FRONTEND_URL,
    process.env.CLIENT_URL,
    process.env.CORS_ALLOWED_ORIGINS,
  ]
    .filter(Boolean)
    .flatMap((value) => String(value).split(','))
    .map(normalizeOrigin)
    .filter(Boolean);

  if (candidates.length === 0) {
    return ['http://localhost:5173'];
  }

  return [...new Set(candidates)];
}

const allowedOrigins = parseAllowedOrigins();

const r2AccountId = (process.env.R2_ACCOUNT_ID || '').trim();
const storageEndpoint = (
  process.env.STORAGE_ENDPOINT ||
  process.env.R2_ENDPOINT ||
  (r2AccountId ? `https://${r2AccountId}.r2.cloudflarestorage.com` : '')
)
  .trim()
  .replace(/\/+$/, '');
const storageBucket = (process.env.STORAGE_BUCKET || process.env.R2_BUCKET || '').trim();
const storageAccessKeyId = (
  process.env.STORAGE_ACCESS_KEY_ID ||
  process.env.R2_ACCESS_KEY_ID ||
  ''
).trim();
const storageSecretAccessKey = (
  process.env.STORAGE_SECRET_ACCESS_KEY ||
  process.env.R2_SECRET_ACCESS_KEY ||
  ''
).trim();
const storageRegion = (process.env.STORAGE_REGION || process.env.R2_REGION || 'auto').trim();
const hasR2Config = Boolean(
  storageEndpoint && storageBucket && storageAccessKeyId && storageSecretAccessKey
);

export const env = {
  port: Number(process.env.PORT) || 5005,
  nodeEnv: process.env.NODE_ENV || 'development',
  isVercel: process.env.VERCEL === '1',
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieSecret: process.env.COOKIE_SECRET || '',
  cookieName: process.env.AUTH_COOKIE_NAME || 'carpe_diem_token',
  clientUrl: allowedOrigins[0],
  allowedOrigins,
  uploadStorageDir: process.env.UPLOAD_STORAGE_DIR || '',
  storageProvider: (
    process.env.STORAGE_PROVIDER || 'gridfs'
  ).trim(),
  storage: {
    r2AccountId,
    endpoint: storageEndpoint,
    bucket: storageBucket,
    region: storageRegion,
    accessKeyId: storageAccessKeyId,
    secretAccessKey: storageSecretAccessKey,
    isConfigured: hasR2Config,
    presignTtlSeconds: Number(process.env.STORAGE_PRESIGN_TTL_SECONDS) || 120,
  },
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  whatsapp: {
    ownerNumber: (process.env.WHATSAPP_OWNER_NUMBER || '+91 8446218623').trim(),
    cloudAccessToken: (process.env.WHATSAPP_CLOUD_ACCESS_TOKEN || '').trim(),
    phoneNumberId: (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim(),
    twilioAccountSid: (process.env.TWILIO_ACCOUNT_SID || '').trim(),
    twilioAuthToken: (process.env.TWILIO_AUTH_TOKEN || '').trim(),
    twilioFrom: (process.env.TWILIO_WHATSAPP_FROM || '').trim(),
    callmebotApiKey: (process.env.CALLMEBOT_API_KEY || '').trim(),
  },
};

export function validateStartupConfig() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGODB_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    const message = `Missing required environment variables: ${missing.join(', ')}`;
    if (env.nodeEnv === 'production') {
      throw new Error(message);
    }
    console.warn(`[Config Warning] ${message}`);
  }
}
