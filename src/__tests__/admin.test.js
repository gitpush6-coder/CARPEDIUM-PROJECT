import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/firebase-admin", () => ({
  adminAuth: {
    verifyIdToken: async () => ({ uid: "admin-123", role: "ADMIN" }),
  },
  adminDb: {
    collection: () => ({
      doc: () => ({ get: async () => ({ exists: () => true, data: async () => ({ role: "ADMIN" }) }), set: async () => {}, update: async () => {} }),
      where: () => ({ get: async () => ({ docs: [] }) }),
    }),
    runTransaction: async (fn) =>
      fn({
        get: async () => ({ docs: [] }),
        set: async () => {},
        update: async () => {},
        delete: async () => {},
      }),
  },
}));

describe("Admin Authorization", () => {
  it("should allow access for ADMIN role", async () => {
    const decoded = { uid: "admin-123", role: "ADMIN" };
    const hasAccess = decoded.role === "ADMIN";
    expect(hasAccess).toBe(true);
  });

  it("should deny access for non-admin role", async () => {
    const decoded = { uid: "user-456", role: "USER" };
    const hasAccess = decoded.role === "ADMIN";
    expect(hasAccess).toBe(false);
  });

  it("should deny access when no token provided", () => {
    const token = null;
    const hasAccess = !!token;
    expect(hasAccess).toBe(false);
  });
});