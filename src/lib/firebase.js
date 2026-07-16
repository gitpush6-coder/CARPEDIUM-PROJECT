import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "local-development-api-key",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "local-development.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "local-development",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "local-development.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "000000000000",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:000000000000:web:localdevelopment",
};

const app = getApps().find((firebaseApp) => firebaseApp.name === "[DEFAULT]")
  || initializeApp(firebaseConfig);
const adminApp = getApps().find((firebaseApp) => firebaseApp.name === "carpediem-admin")
  || initializeApp(firebaseConfig, "carpediem-admin");
const userManagementApp = getApps().find((firebaseApp) => firebaseApp.name === "carpediem-user-management")
  || initializeApp(firebaseConfig, "carpediem-user-management");

export const auth = getAuth(app);
export const adminAuth = getAuth(adminApp);
export const userManagementAuth = getAuth(userManagementApp);
export const db = getFirestore(app);
export const storage = getStorage(app);
