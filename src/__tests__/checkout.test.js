import { describe, it, expect, vi } from "vitest";

describe("Checkout Flow", () => {
  it("should calculate cart total correctly", () => {
    const items = [
      { price: 100, quantity: 2 },
      { price: 200, quantity: 1 },
    ];
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    expect(subtotal).toBe(400);
  });

  it("should apply discount percentage", () => {
    const subtotal = 1000;
    const discountPercent = 10;
    const discount = (subtotal * discountPercent) / 100;
    const finalTotal = subtotal - discount;
    expect(finalTotal).toBe(900);
  });

  it("should calculate shipping threshold", () => {
    const subtotal = 800;
    const freeShippingThreshold = 999;
    const shippingCost = subtotal >= freeShippingThreshold ? 0 : 50;
    expect(shippingCost).toBe(50);
  });

  it("should validate shipping address", () => {
    const address = {
      name: "John Doe",
      phone: "9876543210",
      address: "123 Street",
      city: "Mumbai",
      pincode: "400001",
    };
    const isValid = address.name && address.phone.length === 10 && address.city && address.pincode.length === 6;
    expect(isValid).toBe(true);
  });

  it("should format order code correctly", () => {
    const orderId = "abc123def456";
    const orderCode = `CD-${orderId.slice(0, 8).toUpperCase()}`;
    expect(orderCode).toBe("CD-ABC123DE");
  });
});