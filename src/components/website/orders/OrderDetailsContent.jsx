"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { HiOutlineArrowLeft, HiOutlineDocumentArrowDown, HiOutlineTruck, HiOutlinePhone, HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useViewportFlags } from "@/lib/useViewportFlags";

const timelineSteps = ["Order Placed", "Processing", "Packed", "Shipped", "Out For Delivery", "Delivered"];

const formatCurrency = (amount) => `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (value) => {
  if (!value) return "—";
  if (value?.toDate) return value.toDate().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const getCurrentStepIndex = (status) => {
  const normalized = String(status || "Confirmed").toLowerCase();
  if (["delivered"].includes(normalized)) return 5;
  if (["out for delivery", "out-for-delivery"].includes(normalized)) return 4;
  if (["shipped"].includes(normalized)) return 3;
  if (["packed"].includes(normalized)) return 2;
  if (["processing"].includes(normalized)) return 1;
  return 0;
};

export default function OrderDetailsContent() {
  const params = useParams();
  const { user, loading } = useAuth();
  const { isMax768 } = useViewportFlags();
  const [order, setOrder] = useState(null);
  const [orderLoaded, setOrderLoaded] = useState(false);

  useEffect(() => {
    if (!params?.id || !user?.uid) {
      return;
    }

    const unsubscribe = onSnapshot(doc(db, "orders", params.id), (snapshot) => {
      if (snapshot.exists()) {
        const data = { id: snapshot.id, ...snapshot.data() };
        if (data.userId === user.uid || !data.userId) {
          setOrder(data);
        } else {
          setOrder(null);
        }
      } else {
        setOrder(null);
      }
      setOrderLoaded(true);
    });

    return () => unsubscribe();
  }, [params?.id, user?.uid]);

  const subtotal = useMemo(() => Number(order?.totalAmount || 0), [order]);
  const shipping = subtotal >= 999 ? 0 : 50;
  const discount = 0;
  const totalPaid = Math.max(0, subtotal + shipping - discount);
  const currentStepIndex = getCurrentStepIndex(order?.status || order?.paymentStatus || "Confirmed");

  const items = Array.isArray(order?.products) ? order.products : [];
  const address = order?.shippingAddress || {};

  const isOrderLoading = loading || (Boolean(params?.id && user?.uid) && !orderLoaded);

  if (loading || isOrderLoading) {
    return (
      <main style={{ minHeight: "70vh", padding: "40px 20px", background: "#f6f6f1" }}>
        <div style={{ width: "min(1280px, 100%)", margin: "0 auto", border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px" }}>
          <div style={{ height: "16px", width: "180px", background: "#ecece6", borderRadius: "999px", marginBottom: "12px" }} />
          <div style={{ height: "12px", width: "260px", background: "#f4f4ee", borderRadius: "999px", marginBottom: "18px" }} />
          <div style={{ height: "100px", background: "#f8f8f2", borderRadius: "4px" }} />
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: "40px 20px", background: "#f6f6f1" }}>
        <div style={{ maxWidth: "560px", width: "100%", textAlign: "center", border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "40px 24px" }}>
          <h1 style={{ fontFamily: "Times New Roman, serif", fontSize: "30px", margin: "0 0 10px", color: "#111111" }}>Order not found</h1>
          <p style={{ margin: "0 0 20px", color: "#666666", lineHeight: 1.7 }}>The requested order could not be found or is not accessible.</p>
          <Link href="/my-orders" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "46px", padding: "0 20px", borderRadius: "4px", background: "#111111", color: "#ffffff", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
            Back to Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "80vh", padding: "40px 20px 80px", background: "#f6f6f1" }}>
      <div style={{ width: "min(1280px, 100%)", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "flex-start", flexWrap: "wrap", marginBottom: "20px" }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <Link href="/my-orders" style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#111111", textDecoration: "none", fontFamily: "Times New Roman, serif", fontSize: "14px", fontWeight: 700 }}>
                <HiOutlineArrowLeft size={16} /> Back to Orders
              </Link>
            </div>
            <h1 style={{ margin: "0 0 8px", fontFamily: "Times New Roman, serif", fontSize: isMax768 ? "28px" : "36px", fontWeight: 700, color: "#111111" }}>Order Details</h1>
            <p style={{ margin: 0, fontFamily: "Times New Roman, serif", fontSize: "15px", color: "#666666" }}>Everything about your order in one elegant view.</p>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button type="button" style={{ border: "1px solid #111111", background: "#ffffff", color: "#111111", borderRadius: "4px", padding: "10px 14px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontSize: "13px", fontWeight: 700 }}>
              Download Invoice
            </button>
            <button type="button" style={{ border: "1px solid #111111", background: "#111111", color: "#ffffff", borderRadius: "4px", padding: "10px 14px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontSize: "13px", fontWeight: 700 }}>
              Buy Again
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "minmax(0, 1fr) 360px", gap: "22px", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMax768 ? "20px" : "24px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
                <div>
                  <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "4px" }}>Order Number</div>
                  <div style={{ fontFamily: "Times New Roman, serif", fontSize: "16px", fontWeight: 700, color: "#111111" }}>{order.orderCode || order.id}</div>
                </div>
                <div style={{ border: "1px solid #e5e5dc", borderRadius: "999px", padding: "8px 12px", fontSize: "12px", fontWeight: 700, color: "#111111", background: "#fafaf6" }}>
                  {order.paymentStatus || order.status || "Confirmed"}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "repeat(4, minmax(0, 1fr))", gap: "12px", marginBottom: "18px" }}>
                <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "12px" }}>
                  <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "6px" }}>Order Date</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#111111" }}>{formatDate(order.createdAt)}</div>
                </div>
                <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "12px" }}>
                  <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "6px" }}>Payment Method</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#111111" }}>{order.paymentMethod || "Razorpay"}</div>
                </div>
                <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "12px" }}>
                  <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "6px" }}>Payment Status</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#111111" }}>{order.paymentStatus || "Paid"}</div>
                </div>
                <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "12px" }}>
                  <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "6px" }}>Invoice</div>
                  <button type="button" style={{ border: "none", background: "transparent", color: "#111111", padding: 0, cursor: "pointer", fontSize: "14px", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <HiOutlineDocumentArrowDown size={16} /> Download
                  </button>
                </div>
              </div>
            </section>

            <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMax768 ? "20px" : "24px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
              <h2 style={{ margin: "0 0 16px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Order Tracking</h2>
              <div style={{ display: isMax768 ? "flex" : "grid", flexDirection: isMax768 ? "column" : "unset", gridTemplateColumns: isMax768 ? "unset" : `repeat(${timelineSteps.length}, minmax(0, 1fr))`, gap: isMax768 ? "10px" : "10px", alignItems: "start" }}>
                {timelineSteps.map((step, index) => {
                  const active = index <= currentStepIndex;
                  return (
                    <div key={step} style={{ display: "flex", flexDirection: isMax768 ? "row" : "column", alignItems: "center", gap: isMax768 ? "8px" : "8px", flex: 1 }}>
                      <div style={{ width: isMax768 ? "12px" : "12px", height: isMax768 ? "12px" : "12px", borderRadius: "50%", background: active ? "#111111" : "#d8d8ce", border: active ? "2px solid #111111" : "2px solid #d8d8ce", flexShrink: 0 }} />
                      <div style={{ textAlign: isMax768 ? "left" : "center", flex: 1 }}>
                        <div style={{ fontSize: "13px", fontWeight: 700, color: active ? "#111111" : "#888888" }}>{step}</div>
                      </div>
                      {index < timelineSteps.length - 1 && !isMax768 && <div style={{ height: "1px", background: active ? "#111111" : "#e5e5dc", marginTop: "10px", minWidth: "100%" }} />}
                    </div>
                  );
                })}
              </div>
            </section>

            <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMax768 ? "20px" : "24px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
              <h2 style={{ margin: "0 0 16px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Shipping Address</h2>
              <div style={{ fontFamily: "Times New Roman, serif", fontSize: "15px", color: "#444444", lineHeight: 1.7 }}>
                <div style={{ fontWeight: 700, color: "#111111" }}>{address.fullName || address.name || "Customer"}</div>
                <div>{address.line1 || address.address || "Address details will appear here."}</div>
                {address.line2 ? <div>{address.line2}</div> : null}
                <div>{address.city || address.cityName || ""}{address.state ? `, ${address.state}` : ""}{address.pincode ? ` - ${address.pincode}` : ""}</div>
                <div>{address.phone || address.contact || ""}</div>
              </div>
            </section>

            <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMax768 ? "20px" : "24px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
              <h2 style={{ margin: "0 0 16px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Order Items</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {items.map((item, index) => (
                  <div key={`${item.id || index}-${item.name || "item"}`} style={{ display: "flex", gap: "14px", alignItems: "center", border: "1px solid #e5e5dc", borderRadius: "4px", padding: "12px" }}>
                    <div style={{ width: "84px", height: "104px", borderRadius: "4px", background: "#f2f2ea", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
                      {item.image ? <Image src={item.image} alt={item.name} width={84} height={104} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <HiOutlineTruck size={28} color="#111111" />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "Times New Roman, serif", fontSize: "15px", fontWeight: 700, color: "#111111" }}>{item.name || "Order Item"}</div>
                      <div style={{ fontSize: "13px", color: "#666666", marginTop: "4px" }}>Size: {item.size || "—"}</div>
                      <div style={{ fontSize: "13px", color: "#666666", marginTop: "2px" }}>Color: {item.color || "—"}</div>
                      <div style={{ fontSize: "13px", color: "#666666", marginTop: "2px" }}>Qty: {item.quantity || 1}</div>
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "#111111", whiteSpace: "nowrap" }}>{formatCurrency(item.price || item.totalPrice || 0)}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
              <h2 style={{ margin: "0 0 16px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Price Summary</h2>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", fontSize: "14px", color: "#666666", marginBottom: "8px" }}><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", fontSize: "14px", color: "#666666", marginBottom: "8px" }}><span>Shipping</span><span>{shipping === 0 ? "Free" : formatCurrency(shipping)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", fontSize: "14px", color: "#666666", marginBottom: "8px" }}><span>Discount</span><span>{discount > 0 ? `- ${formatCurrency(discount)}` : "—"}</span></div>
              <div style={{ height: "1px", background: "#e5e5dc", margin: "12px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", fontSize: "18px", fontWeight: 700, color: "#111111" }}><span>Total Paid</span><span>{formatCurrency(totalPaid)}</span></div>
            </section>

            <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
              <h2 style={{ margin: "0 0 16px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Customer Support</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#111111", fontSize: "14px" }}><HiOutlinePhone size={16} /> Need Help?</div>
                <a href="mailto:hello@carpediem.com" style={{ color: "#111111", textDecoration: "none", fontWeight: 700 }}>Contact Us</a>
                <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" style={{ color: "#111111", textDecoration: "none", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "8px" }}><HiOutlineChatBubbleLeftRight size={16} /> WhatsApp Support</a>
              </div>
            </section>

            <section style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <Link href="/products" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 16px", borderRadius: "4px", background: "#111111", color: "#ffffff", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
                Continue Shopping
              </Link>
              <button type="button" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 16px", borderRadius: "4px", border: "1px solid #111111", background: "#ffffff", color: "#111111", fontFamily: "Times New Roman, serif", fontWeight: 700, cursor: "pointer" }}>
                Return / Exchange
              </button>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
