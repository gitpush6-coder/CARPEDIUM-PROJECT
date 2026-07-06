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
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlineTag, HiOutlineTrash } from "react-icons/hi2";
import { db } from "@/lib/firebase";

const emptyDiscount = {
  name: "",
  targetType: "all",
  targetValue: "",
  type: "percent",
  value: "",
  startsAt: "",
  endsAt: "",
  active: true,
};

const inputStyle = {
  width: "100%",
  height: "40px",
  border: "1px solid #7f7f7f",
  borderRadius: "10px",
  padding: "0 12px",
  background: "#ffffff",
  color: "#111111",
  fontFamily: "Times New Roman, serif",
};

export default function DiscountsPage() {
  const [discounts, setDiscounts] = useState([]);
  const [form, setForm] = useState(emptyDiscount);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Check if discount status is based on start/end dates
  const getDiscountStatus = (discount) => {
    if (!discount.startsAt && !discount.endsAt) return discount.active ? "ACTIVE" : "OFF";

    const now = new Date();
    const startDate = discount.startsAt ? new Date(discount.startsAt) : null;
    const endDate = discount.endsAt ? new Date(discount.endsAt) : null;

    if (startDate && now < startDate) return "NOT STARTED";
    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      if (now > endOfDay) return "EXPIRED";
    }

    return discount.active ? "ACTIVE" : "OFF";
  };

  const filteredDiscounts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return discounts;

    return discounts.filter((discount) =>
      [discount.name, discount.targetType, discount.targetValue, discount.type]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [discounts, searchTerm]);

  useEffect(() => {
    const discountsQuery = query(collection(db, "discounts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      discountsQuery,
      (snapshot) => setDiscounts(snapshot.docs.map((discountDoc) => ({ id: discountDoc.id, ...discountDoc.data() }))),
      (error) => console.error("Unable to load discounts:", error)
    );

    return unsubscribe;
  }, []);

  const createDiscount = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await addDoc(collection(db, "discounts"), {
        ...form,
        value: Number(form.value || 0),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setForm(emptyDiscount);
    } catch (error) {
      console.error("Unable to create discount:", error);
      alert("Unable to create discount.");
    } finally {
      setSaving(false);
    }
  };

  const toggleDiscount = async (discount) => {
    await updateDoc(doc(db, "discounts", discount.id), {
      active: !discount.active,
      updatedAt: serverTimestamp(),
    });
  };

  const deleteDiscount = async (discountId) => {
    if (!window.confirm("Delete this discount?")) return;
    await deleteDoc(doc(db, "discounts", discountId));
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
          Discounts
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
          Create campaign discounts for all products, categories, or a product id.
        </p>
      </div>
      <div style={{ border: "1px solid #111111", borderRadius: "16px", padding: "20px", marginBottom: "24px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "18px", marginBottom: "24px" }}>
          <div style={{ position: "relative", minWidth: 0, flex: 1, width: "100%" }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: "16px", display: "flex", alignItems: "center", color: "#7f7f7f" }}>
              <HiOutlineMagnifyingGlass size={18} color="#000000" />
            </div>
            <input
              type="search"
              placeholder="Search discounts..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              style={{
                width: "100%",
                borderRadius: "16px",
                border: "1px solid #7f7f7f",
                background: "#ffffff",
                color: "#111111",
                padding: "12px 16px 12px 44px",
                fontSize: "16px",
                outline: "none",
                minHeight: "48px",
                fontFamily: "Times New Roman, serif",
              }}
            />
          </div>
          <button
            type="submit"
            form="discount-form"
            disabled={saving}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              borderRadius: "16px",
              background: "#111111",
              color: "#ffffff",
              padding: "12px 22px",
              fontSize: "16px",
              fontWeight: 600,
              border: "1px solid #111111",
              cursor: "pointer",
              minHeight: "48px",
            }}
          >
            <HiOutlinePlus size={18} />
            {saving ? "Saving..." : "Add Discount"}
          </button>
        </div>
        <form id="discount-form" onSubmit={createDiscount} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "14px" }}>
          <input placeholder="Campaign name" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} style={inputStyle} required />
          <select value={form.targetType} onChange={(event) => setForm((prev) => ({ ...prev, targetType: event.target.value }))} style={inputStyle}>
            <option value="all">All products</option>
            <option value="category">Category</option>
            <option value="product">Product</option>
          </select>
          <input placeholder="Target id/slug" value={form.targetValue} onChange={(event) => setForm((prev) => ({ ...prev, targetValue: event.target.value }))} style={inputStyle} />
          <select value={form.type} onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))} style={inputStyle}>
            <option value="percent">Percent</option>
            <option value="flat">Flat</option>
          </select>
          <input placeholder="Value" value={form.value} onChange={(event) => setForm((prev) => ({ ...prev, value: event.target.value }))} style={inputStyle} required />
          <input type="date" value={form.startsAt} onChange={(event) => setForm((prev) => ({ ...prev, startsAt: event.target.value }))} style={inputStyle} />
          <input type="date" value={form.endsAt} onChange={(event) => setForm((prev) => ({ ...prev, endsAt: event.target.value }))} style={inputStyle} />
        </form>
      </div>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px" }}>
        {filteredDiscounts.map((discount) => {
          const status = getDiscountStatus(discount);
          const statusColor = status === "ACTIVE" ? "#166534" : status === "EXPIRED" ? "#991b1b" : "#b45309";
          return (
          <article key={discount.id} style={{ border: "1px solid #7f7f7f", borderRadius: "14px", padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ width: "42px", height: "42px", display: "grid", placeItems: "center", background: "#f5f5f5", borderRadius: "10px" }}><HiOutlineTag size={20} /></span>
                <div>
                  <h2 style={{ margin: 0, fontSize: "18px" }}>{discount.name}</h2>
                  <p style={{ margin: "4px 0 0", color: "#666666" }}>
                    {discount.type === "percent" ? `${discount.value}%` : `Rs. ${discount.value}`} on {discount.targetType}
                  </p>
                </div>
              </div>
              <strong style={{ color: statusColor }}>{status}</strong>
            </div>
            <p style={{ color: "#666666" }}>Valid: {discount.startsAt || "Anytime"} to {discount.endsAt || "No end"}</p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button type="button" onClick={() => toggleDiscount(discount)} style={inputStyle}>{discount.active ? "Disable" : "Enable"}</button>
              <button type="button" onClick={() => deleteDiscount(discount.id)} style={{ ...inputStyle, width: "44px", color: "#b91c1c" }} aria-label="Delete discount">
                <HiOutlineTrash size={18} />
              </button>
            </div>
          </article>
        );
        })}
      </section>
    </main>
  );
}
