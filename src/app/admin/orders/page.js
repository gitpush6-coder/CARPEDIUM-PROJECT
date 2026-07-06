"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import {
  HiOutlineClipboardDocumentList,
  HiOutlineMagnifyingGlass,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";
import { db } from "@/lib/firebase";

const statuses = ["All", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"];

const emptyOrder = {
  orderCode: "",
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  productName: "",
  quantity: "1",
  amount: "",
  status: "Confirmed",
  address: "",
};

const inputStyle = {
  width: "100%",
  height: "42px",
  border: "1px solid #7f7f7f",
  borderRadius: "10px",
  padding: "0 12px",
  color: "#000000",
  background: "#ffffff",
  fontFamily: "Times New Roman, serif",
};

const money = (value) => {
  const amount = Number(value || 0);
  return `Rs. ${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [activeStatus, setActiveStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyOrder);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const ordersQuery = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        setOrders(snapshot.docs.map((orderDoc) => ({ id: orderDoc.id, ...orderDoc.data() })));
      },
      (error) => console.error("Unable to load orders:", error)
    );

    return unsubscribe;
  }, []);

  const visibleOrders = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = activeStatus === "All" || order.status === activeStatus;
      const text = [
        order.orderCode,
        order.customerName,
        order.customerEmail,
        order.customerPhone,
        order.productName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && (!term || text.includes(term));
    });
  }, [orders, activeStatus, searchTerm]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const quantity = Math.max(1, Number(form.quantity || 1));
      const amount = Number(String(form.amount || "").replace(/[^0-9.]/g, "")) || 0;

      await addDoc(collection(db, "orders"), {
        ...form,
        orderCode: form.orderCode || `SC-${Date.now()}`,
        quantity,
        amount,
        total: amount,
        paymentStatus: "pending",
        paymentMethod: "manual",
        source: "admin",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setForm(emptyOrder);
      setShowModal(false);
    } catch (error) {
      console.error("Unable to create order:", error);
      alert("Unable to create order.");
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    await updateDoc(doc(db, "orders", orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  };

  const removeOrder = async (orderId) => {
    if (!window.confirm("Delete this order?")) return;
    await deleteDoc(doc(db, "orders", orderId));
  };

  return (
    <main style={{ minHeight: "100vh", padding: "32px", background: "#ffffff", color: "#111111", fontFamily: "Times New Roman, serif" }}>
      <div style={{ marginBottom: "24px" }}>
        <h1
          style={{
            fontSize: "32px",
            fontWeight: 600,
            letterSpacing: "-1px",
            margin: "0 0 8px 0",
            lineHeight: "1.2",
            color: "#000000",
            fontFamily: "Times New Roman, serif",
          }}
        >
          Orders
        </h1>
        <p
          style={{
            color: "#9ca3af",
            fontSize: "16px",
            margin: "0",
            fontWeight: 400,
            lineHeight: "1.5",
          }}
        >
          View, search, create and update customer orders.
        </p>
      </div>

      <section style={{ border: "1px solid #000000", borderRadius: "16px", padding: "24px" }}>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "space-between" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "260px" }}>
            <HiOutlineMagnifyingGlass size={18} style={{ position: "absolute", left: "14px", top: "14px" }} />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by order code, customer, product..."
              style={{ ...inputStyle, paddingLeft: "42px" }}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            style={{ height: "42px", padding: "0 18px", border: "1px solid #111111", borderRadius: "10px", background: "#111111", color: "#ffffff", display: "inline-flex", alignItems: "center", gap: "8px" }}
          >
            <HiOutlinePlus size={18} />
            Add Order
          </button>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "22px" }}>
          {statuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setActiveStatus(status)}
              style={{ borderRadius: "999px", border: "1px solid #111111", padding: "8px 14px", background: activeStatus === status ? "#111111" : "#ffffff", color: activeStatus === status ? "#ffffff" : "#111111" }}
            >
              {status}
            </button>
          ))}
        </div>

        {visibleOrders.length === 0 ? (
          <div style={{ minHeight: "260px", display: "grid", placeItems: "center", textAlign: "center", color: "#666666" }}>
            <div>
              <HiOutlineClipboardDocumentList size={48} />
              <h2 style={{ color: "#111111", marginBottom: "6px" }}>No orders found</h2>
              <p>Orders created by checkout or admin will appear here.</p>
            </div>
          </div>
        ) : (
          <div style={{ overflowX: "auto", marginTop: "24px", border: "1px solid #dddddd", borderRadius: "12px" }}>
            <table style={{ width: "100%", minWidth: "980px", borderCollapse: "collapse" }}>
              <thead style={{ background: "#f5f5f5" }}>
                <tr>
                  {["Order", "Customer", "Product", "Amount", "Status", "Actions"].map((heading) => (
                    <th key={heading} style={{ padding: "14px", textAlign: "left" }}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleOrders.map((order) => (
                  <tr key={order.id} style={{ borderTop: "1px solid #eeeeee" }}>
                    <td style={{ padding: "14px", fontWeight: 700 }}>{order.orderCode || order.id}</td>
                    <td style={{ padding: "14px" }}>
                      <div>{order.customerName || "Customer"}</div>
                      <small>{order.customerEmail || order.customerPhone}</small>
                    </td>
                    <td style={{ padding: "14px" }}>{order.productName || `${order.items?.length || 0} item(s)`}</td>
                    <td style={{ padding: "14px", fontWeight: 700 }}>{money(order.total ?? order.amount)}</td>
                    <td style={{ padding: "14px" }}>
                      <select value={order.status || "Confirmed"} onChange={(event) => updateStatus(order.id, event.target.value)} style={inputStyle}>
                        {statuses.filter((status) => status !== "All").map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ padding: "14px" }}>
                      <button type="button" onClick={() => removeOrder(order.id)} style={{ border: "none", background: "transparent", color: "#b91c1c" }} aria-label="Delete order">
                        <HiOutlineTrash size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "grid", placeItems: "center", zIndex: 1000, padding: "20px" }}>
          <form onSubmit={handleSubmit} style={{ width: "min(780px, 100%)", maxHeight: "92vh", overflowY: "auto", background: "#ffffff", borderRadius: "16px", border: "1px solid #111111" }}>
            <div style={{ padding: "18px 22px", borderBottom: "1px solid #dddddd", display: "flex", justifyContent: "space-between" }}>
              <h2 style={{ margin: 0 }}>Create order</h2>
              <button type="button" onClick={() => setShowModal(false)} style={{ border: "none", background: "transparent" }}><HiOutlineXMark size={22} /></button>
            </div>
            <div style={{ padding: "22px", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              {[
                ["orderCode", "Order code"],
                ["customerName", "Customer name"],
                ["customerEmail", "Customer email"],
                ["customerPhone", "Customer phone"],
                ["productName", "Product"],
                ["quantity", "Quantity"],
                ["amount", "Amount"],
              ].map(([name, label]) => (
                <label key={name} style={{ display: "grid", gap: "8px" }}>
                  <span>{label}</span>
                  <input value={form[name]} onChange={(event) => setForm((prev) => ({ ...prev, [name]: event.target.value }))} style={inputStyle} required={name !== "orderCode"} />
                </label>
              ))}
              <label style={{ display: "grid", gap: "8px" }}>
                <span>Status</span>
                <select value={form.status} onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))} style={inputStyle}>
                  {statuses.filter((status) => status !== "All").map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
              <label style={{ display: "grid", gap: "8px", gridColumn: "1 / -1" }}>
                <span>Delivery address</span>
                <textarea value={form.address} onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))} rows={4} style={{ ...inputStyle, height: "auto", padding: "12px" }} required />
              </label>
            </div>
            <div style={{ padding: "18px 22px", borderTop: "1px solid #dddddd", display: "flex", justifyContent: "flex-end", gap: "12px" }}>
              <button type="button" onClick={() => setShowModal(false)} style={{ height: "40px", padding: "0 18px", border: "1px solid #111111", background: "#ffffff" }}>Cancel</button>
              <button type="submit" disabled={saving} style={{ height: "40px", padding: "0 18px", border: "none", background: "#111111", color: "#ffffff" }}>{saving ? "Saving..." : "Create order"}</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
