"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import LoadingState from "@/components/admin/common/LoadingState";

const money = (value) => `Rs. ${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function Reports() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribers = [
      onSnapshot(collection(db, "orders"), (snapshot) => {
        setOrders(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
        setLoading(false);
      }),
      onSnapshot(collection(db, "products"), (snapshot) => {
        setProducts(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
        setLoading(false);
      }),
      onSnapshot(collection(db, "users"), (snapshot) => {
        setCustomers(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
        setLoading(false);
      }),
    ];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, []);

  const report = useMemo(() => {
    const revenue = orders.reduce((total, order) => total + Number(order.totalAmount || order.total || order.amount || 0), 0);
    const paidOrders = orders.filter((order) => order.paymentStatus === "paid").length;
    const pendingOrders = orders.filter((order) => ["pending", "Confirmed", "Packed"].includes(order.status || order.paymentStatus)).length;
    const lowStock = products.filter((product) => Number(product.stock || 0) <= 5).length;
    const averageOrderValue = orders.length ? revenue / orders.length : 0;

    return { revenue, paidOrders, pendingOrders, lowStock, averageOrderValue };
  }, [orders, products]);

  const cards = [
    ["Revenue", money(report.revenue)],
    ["Average Order Value", money(report.averageOrderValue)],
    ["Paid Orders", report.paidOrders],
    ["Pending Orders", report.pendingOrders],
    ["Products", products.length],
    ["Low Stock", report.lowStock],
    ["Customers", customers.filter((customer) => customer.role !== "ADMIN").length],
  ];

  return (
    <AdminPage
      title="Reports"
      description="Live operational summary generated from Firestore orders, products, and customers."
      bodyStyle={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginTop: "24px" }}
      actions={(
        <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Reports" }]} />
      )}
    >
      {loading ? (
        <LoadingState message="Loading reports..." />
      ) : (
        cards.map(([label, value]) => (
          <article key={label} style={{ border: "1px solid #111111", borderRadius: "12px", padding: "20px" }}>
            <p style={{ margin: "0 0 10px", color: "#666666", textTransform: "uppercase", fontSize: "12px", letterSpacing: "0.08em" }}>{label}</p>
            <strong style={{ fontSize: "28px" }}>{value}</strong>
          </article>
        ))
      )}
    </AdminPage>
  );
}
