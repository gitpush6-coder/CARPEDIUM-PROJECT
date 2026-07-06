"use client";

import { COLORS } from "@/constants/colors";
import { formatPrice } from "@/utils/formatPrice";
import Button from "@/components/common/Button";

const CartSummary = ({ subtotal, shipping = 0, tax = 0, discount = 0, onCheckout, loading = false }) => {
  const total = subtotal + shipping + tax - discount;

  return (
    <div
      style={{
        padding: "24px",
        backgroundColor: COLORS.background.primary,
        border: `1px solid ${COLORS.border}`,
        borderRadius: "8px",
      }}
    >
      <h3
        style={{
          fontSize: "18px",
          fontWeight: "600",
          color: COLORS.text.primary,
          margin: "0 0 16px 0",
        }}
      >
        Order Summary
      </h3>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "14px",
            color: COLORS.text.secondary,
          }}
        >
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        {shipping > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "14px",
              color: COLORS.text.secondary,
            }}
          >
            <span>Shipping</span>
            <span>{formatPrice(shipping)}</span>
          </div>
        )}

        {tax > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "14px",
              color: COLORS.text.secondary,
            }}
          >
            <span>Tax</span>
            <span>{formatPrice(tax)}</span>
          </div>
        )}

        {discount > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "14px",
              color: COLORS.success,
            }}
          >
            <span>Discount</span>
            <span>-{formatPrice(discount)}</span>
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "16px",
            fontWeight: "600",
            color: COLORS.text.primary,
            paddingTop: "12px",
            borderTop: `1px solid ${COLORS.border}`,
          }}
        >
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>

        <Button
          onClick={onCheckout}
          loading={loading}
          disabled={subtotal === 0}
          fullWidth
          style={{ marginTop: "16px" }}
        >
          Proceed to Checkout
        </Button>
      </div>
    </div>
  );
};

export default CartSummary;
