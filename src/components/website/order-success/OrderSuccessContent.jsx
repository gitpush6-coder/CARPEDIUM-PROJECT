"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useCart } from "@/context/CartContext";
import { useViewportFlags } from "@/lib/useViewportFlags";
import { HiOutlineCheckCircle, HiOutlineDocumentArrowDown, HiOutlineTruck } from "react-icons/hi2";

const samplePrice = (price) => {
  const amount = Number(price || 0);
  return `Rs. ${amount.toLocaleString("en-IN")}`;
};

const formatDate = (daysAhead = 5) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

export default function OrderSuccessContent() {
  const { cart } = useCart();
  const { isMax768 } = useViewportFlags();

  const subtotal = useMemo(
    () => cart.reduce((total, item) => total + Number(item.price || 0) * (item.quantity || 1), 0),
    [cart]
  );
  const shipping = subtotal >= 999 ? 0 : 50;
  const discount = 0;
  const totalPaid = subtotal + shipping - discount;

  const orderNumber = useMemo(() => {
    const seed = cart.map((item) => `${item.id || item.name || "item"}-${item.quantity || 1}`).join("-");
    const compact = seed.replace(/[^A-Z0-9]/gi, "").slice(0, 8).toUpperCase();
    return compact ? `CD-${compact}` : "CD-ORDER";
  }, [cart]);
  const deliveryDate = formatDate(5);

  return (
    <main style={{ minHeight: "72vh", padding: "40px 20px 80px", backgroundColor: "#f6f6f1" }}>
      <div style={{ width: "min(1280px, 100%)", margin: "0 auto", display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "minmax(0, 1fr) 360px", gap: "24px", alignItems: "start" }}>
        <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMax768 ? "28px 20px" : "36px 32px", boxShadow: "0 18px 40px rgba(0, 0, 0, 0.04)" }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "76px", height: "76px", borderRadius: "50%", background: "#111111", color: "#ffffff", marginBottom: "20px" }}>
            <HiOutlineCheckCircle size={34} />
          </div>

          <h1 style={{ margin: "0 0 10px", fontFamily: "Times New Roman, serif", fontSize: isMax768 ? "30px" : "38px", fontWeight: 700, color: "#111111" }}>
            Thank You For Your Order!
          </h1>
          <p style={{ margin: "0 0 24px", fontFamily: "Times New Roman, serif", fontSize: "16px", color: "#666666", lineHeight: 1.7 }}>
            Your order has been placed successfully and your confirmation has been saved. We&apos;re preparing your carefully selected pieces for dispatch.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: "12px", marginBottom: "24px" }}>
            <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "14px" }}>
              <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "6px" }}>Order Number</div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "#111111" }}>{orderNumber}</div>
            </div>
            <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "14px" }}>
              <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "6px" }}>Estimated Delivery</div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "#111111" }}>{deliveryDate}</div>
            </div>
            <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "14px" }}>
              <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "6px" }}>Payment Status</div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "#111111" }}>Captured</div>
            </div>
          </div>

          <div style={{ borderTop: "1px solid #e5e5dc", paddingTop: "24px", marginBottom: "24px" }}>
            <h2 style={{ margin: "0 0 12px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Shipping Address</h2>
            <div style={{ fontFamily: "Times New Roman, serif", fontSize: "15px", color: "#444444", lineHeight: 1.7 }}>
              <div style={{ fontWeight: 700, color: "#111111" }}>Aarav Sharma</div>
              <div>17, River View Apartments</div>
              <div>Near City Center</div>
              <div>Mumbai, Maharashtra - 400001</div>
              <div>+91 98765 43210</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link href="/products" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "46px", padding: "0 20px", borderRadius: "4px", background: "#111111", color: "#ffffff", textDecoration: "none", fontFamily: "Times New Roman, serif", fontSize: "14px", fontWeight: 700 }}>
              Continue Shopping
            </Link>
            <button type="button" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "46px", padding: "0 20px", borderRadius: "4px", border: "1px solid #111111", background: "#ffffff", color: "#111111", fontFamily: "Times New Roman, serif", fontSize: "14px", fontWeight: 700, cursor: "pointer" }}>
              Track Order
            </button>
          </div>
        </section>

        <aside style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 14px 36px rgba(0, 0, 0, 0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <HiOutlineTruck size={18} color="#111111" />
            <h2 style={{ margin: 0, fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Order Summary</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
            {cart.map((item) => (
              <div key={`${item.id}-${item.size || "default"}-${item.color || "default"}`} style={{ display: "flex", justifyContent: "space-between", gap: "8px", fontSize: "14px", color: "#444444" }}>
                <span>{item.name} × {item.quantity || 1}</span>
                <span>{samplePrice(item.price || 0)}</span>
              </div>
            ))}
          </div>
          <div style={{ height: "1px", backgroundColor: "#e5e5dc", margin: "12px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#666666", marginBottom: "8px" }}>
            <span>Subtotal</span>
            <span>{samplePrice(subtotal)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#666666", marginBottom: "8px" }}>
            <span>Shipping</span>
            <span>{shipping === 0 ? "Free" : samplePrice(shipping)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#666666", marginBottom: "8px" }}>
            <span>Discount</span>
            <span>{discount > 0 ? `- ${samplePrice(discount)}` : "—"}</span>
          </div>
          <div style={{ height: "1px", backgroundColor: "#e5e5dc", margin: "12px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "18px", fontWeight: 700, color: "#111111" }}>
            <span>Total Paid</span>
            <span>{samplePrice(totalPaid)}</span>
          </div>

          <div style={{ marginTop: "20px", borderTop: "1px solid #e5e5dc", paddingTop: "16px" }}>
            <button type="button" style={{ display: "inline-flex", alignItems: "center", gap: "6px", border: "none", background: "transparent", color: "#111111", fontFamily: "Times New Roman, serif", fontSize: "14px", fontWeight: 700, cursor: "pointer", padding: 0 }}>
              <HiOutlineDocumentArrowDown size={16} /> Invoice Download
            </button>
            <div style={{ marginTop: "8px", fontSize: "12px", color: "#888888" }}>Coming soon.</div>
          </div>
        </aside>
      </div>
    </main>
  );
}
