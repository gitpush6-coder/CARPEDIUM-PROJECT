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
import { HiOutlineClipboardDocumentList, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminToolbar from "@/components/admin/common/AdminToolbar";
import AdminSearch from "@/components/admin/common/AdminSearch";
import AdminFilter from "@/components/admin/common/AdminFilter";
import AdminTable from "@/components/admin/common/AdminTable";
import AdminModal from "@/components/admin/common/AdminModal";
import EmptyState from "@/components/admin/common/EmptyState";
import LoadingState from "@/components/admin/common/LoadingState";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import DeleteDialog from "@/components/admin/common/DeleteDialog";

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  useEffect(() => {
    const ordersQuery = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        setOrders(snapshot.docs.map((orderDoc) => ({ id: orderDoc.id, ...orderDoc.data() })));
        setError("");
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load orders:", error);
        setError("Unable to load orders. Please refresh the page.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const visibleOrders = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = activeStatus === "All" || order.status === activeStatus;
      const text = [order.orderCode, order.customerName, order.customerEmail, order.customerPhone, order.productName]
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

  const requestDeleteOrder = (orderId) => {
    setPendingDeleteId(orderId);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteOrder = async () => {
    if (!pendingDeleteId) return;

    try {
      await deleteDoc(doc(db, "orders", pendingDeleteId));
    } catch (error) {
      console.error("Unable to delete order:", error);
      setError("Unable to delete the selected order.");
    } finally {
      setPendingDeleteId(null);
      setDeleteDialogOpen(false);
    }
  };

  return (
    <AdminPage
      title="Orders"
      description="View, search, create and update customer orders."
      bodyStyle={{ background: "#ffffff", border: "1px solid #000000", borderRadius: "16px", padding: "24px", marginTop: "32px" }}
      actions={<AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Orders" }]} />}
    >
      <AdminToolbar style={{ gap: "16px", justifyContent: "space-between", marginTop: "8px" }}>
        <AdminSearch
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by order code, customer, product..."
          containerStyle={{ flex: 1, minWidth: "260px" }}
          inputStyle={{ ...inputStyle, paddingLeft: "42px" }}
        />
        <button
          type="button"
          onClick={() => setShowModal(true)}
          style={{ height: "42px", padding: "0 18px", border: "1px solid #111111", borderRadius: "10px", background: "#111111", color: "#ffffff", display: "inline-flex", alignItems: "center", gap: "8px" }}
        >
          <HiOutlinePlus size={18} />
          Add Order
        </button>
      </AdminToolbar>

      <AdminFilter options={statuses} value={activeStatus} onChange={setActiveStatus} style={{ marginTop: "22px" }} />

      {loading ? (
        <LoadingState message="Loading orders..." />
      ) : error ? (
        <EmptyState title="Unable to load orders" description={error} icon={HiOutlineClipboardDocumentList} />
      ) : visibleOrders.length === 0 ? (
        <EmptyState title="No orders found" description="Orders created by checkout or admin will appear here." icon={HiOutlineClipboardDocumentList} />
      ) : (
        <AdminTable headers={["Order", "Customer", "Product", "Amount", "Status", "Actions"]}>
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
                <button type="button" onClick={() => requestDeleteOrder(order.id)} style={{ border: "none", background: "transparent", color: "#b91c1c" }} aria-label="Delete order">
                  <HiOutlineTrash size={20} />
                </button>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      <AdminModal
        isOpen={showModal}
        title="Create order"
        onClose={() => setShowModal(false)}
        bodyStyle={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}
        footer={(
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
            <button type="button" onClick={() => setShowModal(false)} style={{ height: "40px", padding: "0 18px", border: "1px solid #111111", background: "#ffffff" }}>
              Cancel
            </button>
            <button type="submit" form="order-form" disabled={saving} style={{ height: "40px", padding: "0 18px", border: "none", background: "#111111", color: "#ffffff" }}>
              {saving ? "Saving..." : "Create order"}
            </button>
          </div>
        )}
      >
        <form id="order-form" onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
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
        </form>
      </AdminModal>

      <DeleteDialog
        isOpen={deleteDialogOpen}
        title="Delete order"
        message="This action will remove the selected order from the admin list."
        confirmLabel="Delete"
        onConfirm={confirmDeleteOrder}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPendingDeleteId(null);
        }}
      />
    </AdminPage>
  );
}
