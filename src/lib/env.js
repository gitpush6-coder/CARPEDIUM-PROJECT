/**
 * Environment variable validation utility.
 * Checks that required environment variables are set at build time.
 * Server-side only.
 */

const REQUIRED_SERVER_VARS = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
  "RAZORPAY_KEY_ID",
  "RAZORPAY_KEY_SECRET",
];

const REQUIRED_CLIENT_VARS = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
];

export function validateServerEnv() {
  if (typeof window !== "undefined") return true;

  const missing = REQUIRED_SERVER_VARS.filter(
    (name) => !process.env[name]
  );

  if (missing.length > 0) {
    console.warn(
      `Missing server environment variables: ${missing.join(", ")}`
    );
    return false;
  }

  return true;
}

export function validateClientEnv() {
  const missing = REQUIRED_CLIENT_VARS.filter(
    (name) => !process.env[name]
  );

  if (missing.length > 0) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        `Missing client environment variables: ${missing.join(", ")}`
      );
    }
    return false;
  }

  return true;
}

export function getRequiredEnvVar(name, fallback = "") {
  const value = process.env[name];
  if (!value) {
    if (process.env.NODE_ENV === "development") {
      console.warn(`Environment variable ${name} is not set, using fallback`);
    }
    return fallback;
  }
  return value;
}

const env = {
  validateServerEnv,
  validateClientEnv,
  getRequiredEnvVar,
};
export default env;
