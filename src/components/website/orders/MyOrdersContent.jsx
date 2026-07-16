"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { HiOutlineMagnifyingGlass, HiOutlineArchiveBoxXMark, HiOutlineTruck } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useViewportFlags } from "@/lib/useViewportFlags";

const statusOptions = ["All", "Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const formatCurrency = (amount) => `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (value) => {
  if (!value) return "—";
  if (value?.toDate) return value.toDate().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const getEstimatedDelivery = (order) => {
  if (order?.estimatedDeliveryDate) return order.estimatedDeliveryDate;
  const base = order?.createdAt?.toDate ? order.createdAt.toDate() : new Date(order?.createdAt || Date.now());
  const target = new Date(base);
  target.setDate(target.getDate() + 7);
  return target.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const getOrderProducts = (order) => {
  if (Array.isArray(order?.products) && order.products.length) return order.products;
  return [
    {
      name: order?.productName || order?.items?.[0]?.name || "Product",
      quantity: order?.quantity || order?.itemCount || 1,
      image: order?.productImage || order?.items?.[0]?.image || "",
    },
  ];
};

const statusTone = (rawStatus) => {
  const status = String(rawStatus || "Pending").toLowerCase();
  if (["delivered", "paid"].includes(status)) {
    return { background: "#f0fdf4", color: "#166534", border: "1px solid #bbf7d0" };
  }
  if (["shipped", "processing", "packed"].includes(status)) {
    return { background: "#fff7ed", color: "#9a2c00", border: "1px solid #fdba74" };
  }
  if (["cancelled", "canceled", "failed"].includes(status)) {
    return { background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" };
  }
  return { background: "#f5f5f5", color: "#111111", border: "1px solid #e5e5dc" };
};

export default function MyOrdersContent() {
  const { user, loading } = useAuth();
  const { isMax768 } = useViewportFlags();
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeStatus, setActiveStatus] = useState("All");
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  useEffect(() => {
    if (!user?.uid) return;

    const ordersQuery = query(collection(db, "orders"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => setOrders(snapshot.docs.map((orderDoc) => ({ id: orderDoc.id, ...orderDoc.data() }))),
      (error) => console.error("Unable to load orders:", error)
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const filteredOrders = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      const productList = getOrderProducts(order);
      const searchable = [
        order.orderCode,
        order.id,
        order.paymentMethod,
        order.paymentStatus,
        order.status,
        productList.map((item) => item.name).join(" "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesStatus = activeStatus === "All" || String(order.status || order.paymentStatus || "Pending").toLowerCase() === activeStatus.toLowerCase();
      const matchesSearch = normalizedQuery === "" || searchable.includes(normalizedQuery);
      return matchesStatus && matchesSearch;
    });
  }, [orders, searchTerm, activeStatus]);

  if (loading) {
    return (
      <main style={{ minHeight: "70vh", padding: "40px 20px", background: "#f6f6f1" }}>
        <div style={{ width: "min(1280px, 100%)", margin: "0 auto", border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px" }}>
          <div style={{ height: "18px", width: "180px", background: "#ecece6", borderRadius: "999px", marginBottom: "12px" }} />
          <div style={{ height: "12px", width: "240px", background: "#f4f4ee", borderRadius: "999px", marginBottom: "18px" }} />
          <div style={{ height: "90px", background: "#f8f8f2", borderRadius: "4px" }} />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: "40px 20px", background: "#f6f6f1" }}>
        <div style={{ maxWidth: "560px", width: "100%", textAlign: "center", border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "40px 24px" }}>
          <h1 style={{ fontFamily: "Times New Roman, serif", fontSize: "30px", margin: "0 0 10px", color: "#111111" }}>Sign in to view your orders</h1>
          <p style={{ margin: "0 0 20px", color: "#666666", lineHeight: 1.7 }}>Your order history appears here once you are signed in.</p>
          <Link href="/login" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "46px", padding: "0 22px", background: "#111111", color: "#ffffff", borderRadius: "4px", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
            Go to login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "80vh", padding: "40px 20px 80px", background: "#f6f6f1" }}>
      <div style={{ width: "min(1280px, 100%)", margin: "0 auto" }}>
        <div style={{ marginBottom: "24px" }}>
          <h1 style={{ margin: "0 0 8px", fontFamily: "Times New Roman, serif", fontSize: isMax768 ? "28px" : "36px", fontWeight: 700, color: "#111111" }}>My Orders</h1>
          <p style={{ margin: 0, fontFamily: "Times New Roman, serif", fontSize: "15px", color: "#666666" }}>Track every delivery, review your purchase history, and revisit favorite pieces.</p>
        </div>

        <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMax768 ? "16px" : "20px", marginBottom: "20px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ position: "relative", minWidth: "240px", flex: 1 }}>
              <HiOutlineMagnifyingGlass size={18} color="#666666" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }} />
              <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search by order or product" style={{ width: "100%", height: "44px", border: "1px solid #d8d8ce", borderRadius: "4px", padding: "0 12px 0 40px", fontFamily: "Times New Roman, serif", fontSize: "14px", color: "#111111" }} />
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {statusOptions.map((status) => {
                const selected = activeStatus === status;
                return (
                  <button key={status} type="button" onClick={() => setActiveStatus(status)} style={{ border: selected ? "1px solid #111111" : "1px solid #d8d8ce", background: selected ? "#111111" : "#ffffff", color: selected ? "#ffffff" : "#111111", borderRadius: "999px", padding: "8px 12px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontSize: "13px", fontWeight: 700 }}>
                    {status}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {filteredOrders.length === 0 ? (
          <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMax768 ? "36px 20px" : "48px 32px", textAlign: "center", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
            <div style={{ width: "140px", height: "140px", borderRadius: "50%", background: "#efefe8", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "18px" }}>
              <HiOutlineArchiveBoxXMark size={68} color="#111111" />
            </div>
            <h2 style={{ margin: "0 0 8px", fontFamily: "Times New Roman, serif", fontSize: "24px", fontWeight: 700, color: "#111111" }}>No Orders Yet</h2>
            <p style={{ margin: "0 0 20px", fontFamily: "Times New Roman, serif", fontSize: "15px", color: "#666666" }}>Your order history will show up here once you place your first purchase.</p>
            <Link href="/products" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "46px", padding: "0 20px", borderRadius: "4px", background: "#111111", color: "#ffffff", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
              Continue Shopping
            </Link>
          </section>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {filteredOrders.map((order) => {
              const productList = getOrderProducts(order);
              const primaryProduct = productList[0] || {};
              const statusLabel = String(order.status || order.paymentStatus || "Pending");
              const statusStyle = statusTone(statusLabel);
              const totalAmount = Number(order.totalAmount || order.total || order.amount || 0);
              const paymentMethod = order.paymentMethod || "Razorpay";
              const paymentStatus = order.paymentStatus || "Pending";
              const deliveryDate = getEstimatedDelivery(order);
              const canCancel = ["pending", "processing", "confirmed"].includes(String(statusLabel).toLowerCase());

              return (
                <article key={order.id} style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMax768 ? "18px" : "22px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "flex-start", flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "4px" }}>Order Number</div>
                      <div style={{ fontFamily: "Times New Roman, serif", fontSize: "15px", fontWeight: 700, color: "#111111" }}>{order.orderCode || order.id}</div>
                    </div>
                    <span style={{ ...statusStyle, borderRadius: "999px", padding: "7px 10px", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>{statusLabel}</span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "minmax(0, 1fr) 260px", gap: isMax768 ? "14px" : "24px", marginTop: "16px" }}>
                    <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                      <div style={{ width: "80px", height: "100px", borderRadius: "4px", background: "#f2f2ea", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
                        {primaryProduct.image ? <Image src={primaryProduct.image} alt={primaryProduct.name} width={80} height={100} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <HiOutlineTruck size={28} color="#111111" />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: "Times New Roman, serif", fontSize: "16px", fontWeight: 700, color: "#111111" }}>{primaryProduct.name || "Order Item"}</div>
                        <div style={{ fontSize: "13px", color: "#666666", marginTop: "6px" }}>Quantity: {primaryProduct.quantity || 1}</div>
                        <div style={{ fontSize: "13px", color: "#666666", marginTop: "6px" }}>Ordered on: {formatDate(order.createdAt)}</div>
                        <div style={{ fontSize: "13px", color: "#666666", marginTop: "4px" }}>Estimated delivery: {deliveryDate}</div>
                      </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px", color: "#444444" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}><span>Total</span><strong style={{ color: "#111111" }}>{formatCurrency(totalAmount)}</strong></div>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}><span>Payment</span><span>{paymentMethod}</span></div>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}><span>Status</span><span>{paymentStatus}</span></div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "18px" }}>
                    <Link href={`/orders/${order.id}`} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", border: "1px solid #111111", background: "#ffffff", color: "#111111", borderRadius: "4px", padding: "9px 12px", textDecoration: "none", fontFamily: "Times New Roman, serif", fontSize: "13px", fontWeight: 700 }}>
                      View Details
                    </Link>
                    <Link href={`/orders/${order.id}`} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", border: "1px solid #d8d8ce", background: "#ffffff", color: "#111111", borderRadius: "4px", padding: "9px 12px", textDecoration: "none", fontFamily: "Times New Roman, serif", fontSize: "13px", fontWeight: 700 }}>
                      Track Order
                    </Link>
                    <button type="button" disabled style={{ border: "1px solid #e5e5dc", background: "#fafaf6", color: "#888888", borderRadius: "4px", padding: "9px 12px", cursor: "not-allowed", fontFamily: "Times New Roman, serif", fontSize: "13px", fontWeight: 700 }}>
                      Download Invoice
                    </button>
                    <Link href="/products" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", border: "1px solid #111111", background: "#111111", color: "#ffffff", borderRadius: "4px", padding: "9px 12px", textDecoration: "none", fontFamily: "Times New Roman, serif", fontSize: "13px", fontWeight: 700 }}>
                      Buy Again
                    </Link>
                    {canCancel && (
                      <button type="button" style={{ border: "1px solid #b91c1c", background: "#ffffff", color: "#b91c1c", borderRadius: "4px", padding: "9px 12px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontSize: "13px", fontWeight: 700 }}>
                        Cancel Order
                      </button>
                    )}
                  </div>

                  {expandedOrderId === order.id && (
                    <div style={{ marginTop: "16px", borderTop: "1px solid #e5e5dc", paddingTop: "14px", fontSize: "14px", color: "#444444" }}>
                      <div style={{ display: "grid", gap: "6px" }}>
                        <div><strong style={{ color: "#111111" }}>Delivery address:</strong> {order.shippingAddress?.line1 || order.shippingAddress?.address || "Saved address available in your account."}</div>
                        <div><strong style={{ color: "#111111" }}>Items:</strong> {productList.map((item) => `${item.name} × ${item.quantity || 1}`).join(", ")}</div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
