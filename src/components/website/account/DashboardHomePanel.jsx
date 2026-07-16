"use client";

import Link from "next/link";
import { HiOutlineArrowRight, HiOutlineClipboardDocumentList, HiOutlineCog6Tooth, HiOutlinePaintBrush, HiOutlineShoppingBag } from "react-icons/hi2";

export default function DashboardHomePanel({ user, orders = [], customRequests = [] }) {
  const completedOrders = orders.filter((order) => String(order.status || order.paymentStatus || "").toLowerCase() === "delivered").length;
  const pendingOrders = orders.filter((order) => String(order.status || order.paymentStatus || "").toLowerCase() !== "delivered").length;

  const statCards = [
    { label: "Total Orders", value: orders.length, icon: HiOutlineClipboardDocumentList },
    { label: "Pending Orders", value: pendingOrders, icon: HiOutlineShoppingBag },
    { label: "Completed Orders", value: completedOrders, icon: HiOutlineCog6Tooth },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "6px" }}>Welcome back</div>
            <h2 style={{ margin: "0 0 8px", fontFamily: "Times New Roman, serif", fontSize: "24px", fontWeight: 700, color: "#111111" }}>{user?.displayName || user?.email || "Customer"}</h2>
            <p style={{ margin: 0, color: "#666666", lineHeight: 1.7 }}>Your account overview is ready. Review recent orders, track progress, and start a new custom-printing request.</p>
          </div>
          <Link href="/products" style={{ display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px", padding: "0 16px", borderRadius: "4px", background: "#111111", color: "#ffffff", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
            Continue Shopping <HiOutlineArrowRight size={16} />
          </Link>
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "18px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
                <div>
                  <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888" }}>{card.label}</div>
                  <div style={{ fontFamily: "Times New Roman, serif", fontSize: "24px", fontWeight: 700, color: "#111111", marginTop: "6px" }}>{card.value}</div>
                </div>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#f2f2ea", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon size={18} color="#111111" /></div>
              </div>
            </div>
          );
        })}
      </div>

      <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "14px" }}>
          <h3 style={{ margin: 0, fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Recent Orders</h3>
          <Link href="/my-orders" style={{ color: "#111111", textDecoration: "none", fontWeight: 700, fontSize: "14px" }}>View all</Link>
        </div>
        {orders.length === 0 ? <div style={{ color: "#666666" }}>No orders yet. Start with a new purchase to see updates here.</div> : <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>{orders.slice(0, 3).map((order) => <div key={order.id} style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}><div><div style={{ fontWeight: 700, color: "#111111" }}>{order.orderCode || order.id}</div><div style={{ fontSize: "13px", color: "#666666" }}>{order.status || order.paymentStatus || "Pending"}</div></div><div style={{ fontSize: "14px", color: "#111111", fontWeight: 700 }}>Rs. {Number(order.totalAmount || order.total || order.amount || 0).toLocaleString("en-IN")}</div></div>)}</div>}
      </section>

      <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "14px" }}>
          <h3 style={{ margin: 0, fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Quick Actions</h3>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link href="/profile" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 16px", borderRadius: "4px", border: "1px solid #111111", background: "#ffffff", color: "#111111", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>Edit Profile</Link>
          <Link href="/my-orders" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 16px", borderRadius: "4px", border: "1px solid #111111", background: "#111111", color: "#ffffff", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>Track Orders</Link>
          <Link href="/products" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 16px", borderRadius: "4px", border: "1px solid #111111", background: "#ffffff", color: "#111111", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>Continue Shopping</Link>
          <Link href="/custom-printing" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 16px", borderRadius: "4px", border: "1px solid #111111", background: "#ffffff", color: "#111111", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}><HiOutlinePaintBrush size={16} style={{ marginRight: "6px" }} />Request Custom Printing</Link>
        </div>
      </section>
    </div>
  );
}
