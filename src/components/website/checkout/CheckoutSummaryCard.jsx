"use client";

export default function CheckoutSummaryCard({ items, subtotal, shipping, discount, total, selectedPayment, onPlaceOrder, isPlacingOrder, placeOrderDisabled }) {
  return (
    <aside style={{ position: "sticky", top: "24px", fontFamily: "Times New Roman, serif" }}>
      <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 14px 36px rgba(0, 0, 0, 0.04)" }}>
        <h2 style={{ margin: "0 0 16px", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Order Summary</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
          {items.map((item) => (
            <div key={`${item.id}-${item.size || "default"}-${item.color || "default"}`} style={{ display: "flex", justifyContent: "space-between", gap: "10px", fontSize: "14px", color: "#444444" }}>
              <span>{item.name} × {item.quantity || 1}</span>
              <span>Rs. {Number(item.price || 0).toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>
        <div style={{ height: "1px", backgroundColor: "#e5e5dc", margin: "14px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#666666", marginBottom: "8px" }}>
          <span>Subtotal</span>
          <span>Rs. {subtotal.toLocaleString("en-IN")}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#666666", marginBottom: "8px" }}>
          <span>Shipping</span>
          <span>{shipping === 0 ? "Free" : `Rs. ${shipping.toLocaleString("en-IN")}`}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#666666", marginBottom: "8px" }}>
          <span>Discount</span>
          <span>{discount > 0 ? `-Rs. ${discount.toLocaleString("en-IN")}` : "—"}</span>
        </div>
        <div style={{ height: "1px", backgroundColor: "#e5e5dc", margin: "14px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "18px", fontWeight: 700, color: "#111111", marginBottom: "18px" }}>
          <span>Total</span>
          <span>Rs. {total.toLocaleString("en-IN")}</span>
        </div>
        <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "12px", marginBottom: "16px", background: "#fafaf6" }}>
          <div style={{ fontSize: "13px", color: "#666666", lineHeight: 1.5 }}>
            Payment method: <strong>{selectedPayment === "cod" ? "Cash on Delivery" : "Razorpay"}</strong>
          </div>
        </div>
        <button type="button" onClick={onPlaceOrder} disabled={placeOrderDisabled || isPlacingOrder} style={{ width: "100%", height: "46px", border: "none", borderRadius: "4px", background: "#111111", color: "#ffffff", fontFamily: "Times New Roman, serif", fontSize: "14px", fontWeight: 700, cursor: placeOrderDisabled || isPlacingOrder ? "default" : "pointer", opacity: placeOrderDisabled || isPlacingOrder ? 0.75 : 1 }}>
          {isPlacingOrder ? "Placing order..." : "Place Order"}
        </button>
      </div>
    </aside>
  );
}
