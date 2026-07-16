import "@testing-library/jest-dom";

// Mock Firebase
const mockFirebase = {
  auth: {
    onAuthStateChanged: () => () => {},
    createUserWithEmailAndPassword: async () => ({ user: { uid: "test-uid" } }),
    signInWithEmailAndPassword: async () => ({ user: { uid: "test-uid" } }),
    updateProfile: async () => {},
  },
  firestore: {
    collection: () => ({
      doc: () => ({ get: async () => ({ exists: () => false, data: async () => ({}) }), set: async () => {} }),
      where: () => ({ get: async () => ({ docs: [] }) }),
    }),
    doc: () => ({
      get: async () => ({ exists: () => false, data: async () => ({ items: [] }) }),
      set: async () => {},
      update: async () => {},
    }),
  },
};

// Mock firebase modules using globalThis to avoid ESM issues
globalThis.require = globalThis.require || ((id) => {
  if (id.includes('@/lib/firebase')) return mockFirebase;
  if (id.includes('firebase/auth')) return mockFirebase.auth;
  if (id.includes('firebase/firestore')) return mockFirebase.firestore;
});

// Provide common mocks
vi.mock("@/lib/firebase", () => ({
  auth: mockFirebase.auth,
  db: mockFirebase.firestore,
}));

vi.mock("@/lib/firebase-admin", () => ({
  adminAuth: { verifyIdToken: async () => ({ uid: "test-uid" }), deleteUser: async () => {} },
  adminDb: {
    collection: () => ({ doc: () => ({ set: async () => {}, update: async () => {} }), where: () => ({ get: async () => ({ docs: [] }) }) }),
    runTransaction: async (fn) => fn({
      get: async () => ({ docs: [] }),
      set: async () => {},
      update: async () => {},
      delete: async () => {},
    }),
  },
}));

// Mock window.confirm
if (typeof window !== "undefined") {
  window.confirm = () => true;
}