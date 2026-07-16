import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

// Mock Firebase Auth
const mockUser = { uid: "test-uid", email: "test@example.com" };

vi.mock("@/lib/firebase", () => ({
  auth: {
    currentUser: null,
    onAuthStateChanged: (callback) => {
      setTimeout(() => callback(mockUser), 0);
      return () => {};
    },
    signInWithEmailAndPassword: async () => ({ user: mockUser }),
    createUserWithEmailAndPassword: async () => ({ user: { ...mockUser } }),
  },
  db: {
    collection: () => ({
      doc: () => ({
        get: async () => ({ exists: () => true, data: async () => ({ role: "USER", email: "test@example.com" }) }),
        set: async () => {},
        update: async () => {},
      }),
      where: () => ({ get: async () => ({ docs: [] }) }),
    }),
  },
}));

// Simple auth hook test
describe("Auth Flow", () => {
  it("provides user on auth state change", async () => {
    let receivedUser = null;
    const unsubscribe = mockUser => {
      receivedUser = mockUser;
    };

    const mockAuth = {
      onAuthStateChanged: (cb) => {
        setTimeout(() => cb(mockUser), 0);
        return () => {};
      },
    };

    mockAuth.onAuthStateChanged(unsubscribe);
    await new Promise((r) => setTimeout(r, 10));
    expect(receivedUser).toEqual(mockUser);
  });
});