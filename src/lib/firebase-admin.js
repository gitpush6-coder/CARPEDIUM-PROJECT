import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const serviceAccount = {
  project_id: process.env.FIREBASE_PROJECT_ID,
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
  private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
};

let adminApp = null;

if (getApps().length > 0) {
  adminApp = getApps()[0];
} else if (
  serviceAccount.project_id &&
  serviceAccount.client_email &&
  serviceAccount.private_key
) {
  adminApp = initializeApp({
    credential: cert(serviceAccount),
  });
}

export const adminAuth = adminApp ? getAuth(adminApp) : null;
export const adminDb = adminApp ? getFirestore(adminApp) : null;

export async function verifyIdToken(idToken) {
  if (!adminAuth) throw new Error("Firebase Admin is not initialized");
  return adminAuth.verifyIdToken(idToken);
}

export async function deleteUser(idToken) {
  if (!adminAuth) throw new Error("Firebase Admin is not initialized");
  const decoded = await adminAuth.verifyIdToken(idToken);
  await adminAuth.deleteUser(decoded.uid);
  return decoded;
}