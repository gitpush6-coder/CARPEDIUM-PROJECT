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
import { HiOutlinePlus, HiOutlinePower, HiOutlineTicket, HiOutlineTrash } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminToolbar from "@/components/admin/common/AdminToolbar";
import AdminSearch from "@/components/admin/common/AdminSearch";
import EmptyState from "@/components/admin/common/EmptyState";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import LoadingState from "@/components/admin/common/LoadingState";
import DeleteDialog from "@/components/admin/common/DeleteDialog";

const emptyCoupon = {
  code: "",
  type: "percent",
  value: "",
  minimumAmount: "",
  usageLimit: "",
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

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(emptyCoupon);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const getCouponStatus = (coupon) => {
    if (!coupon.startsAt && !coupon.endsAt) return coupon.active ? "ACTIVE" : "OFF";

    const now = new Date();
    const startDate = coupon.startsAt ? new Date(coupon.startsAt) : null;
    const endDate = coupon.endsAt ? new Date(coupon.endsAt) : null;

    if (startDate && now < startDate) return "NOT STARTED";
    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      if (now > endOfDay) return "EXPIRED";
    }

    return coupon.active ? "ACTIVE" : "OFF";
  };

  const filteredCoupons = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return coupons;

    return coupons.filter((coupon) =>
      [coupon.code, coupon.type, coupon.minimumAmount?.toString(), coupon.usageLimit?.toString(), coupon.startsAt, coupon.endsAt]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [coupons, searchTerm]);

  useEffect(() => {
    const couponsQuery = query(collection(db, "coupons"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      couponsQuery,
      (snapshot) => {
        setCoupons(snapshot.docs.map((couponDoc) => ({ id: couponDoc.id, ...couponDoc.data() })));
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load coupons:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const createCoupon = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await addDoc(collection(db, "coupons"), {
        ...form,
        code: form.code.trim().toUpperCase(),
        value: Number(form.value || 0),
        minimumAmount: Number(form.minimumAmount || 0),
        usageLimit: Number(form.usageLimit || 0),
        used: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setForm(emptyCoupon);
    } catch (error) {
      console.error("Unable to create coupon:", error);
      alert("Unable to create coupon.");
    } finally {
      setSaving(false);
    }
  };

  const toggleCoupon = async (coupon) => {
    await updateDoc(doc(db, "coupons", coupon.id), {
      active: !coupon.active,
      updatedAt: serverTimestamp(),
    });
  };

  const requestDeleteCoupon = (couponId) => {
    setPendingDeleteId(couponId);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteCoupon = async () => {
    if (!pendingDeleteId) return;

    try {
      await deleteDoc(doc(db, "coupons", pendingDeleteId));
    } catch (error) {
      console.error("Unable to delete coupon:", error);
      alert("Unable to delete coupon.");
    } finally {
      setPendingDeleteId(null);
      setDeleteDialogOpen(false);
    }
  };

  return (
    <AdminPage
      title="Coupons"
      description="Create and manage promotional coupons for your customers."
      bodyStyle={{ background: "#ffffff", border: "1px solid #000000", borderRadius: "16px", padding: "24px", marginTop: "32px" }}
      actions={(
        <>
          <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Coupons" }]} />
          <AdminToolbar style={{ gap: "16px", justifyContent: "space-between", marginTop: "8px" }}>
            <AdminSearch value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search coupons..." containerStyle={{ maxWidth: "360px" }} />
            <button type="submit" form="coupon-form" disabled={saving} style={{ height: "44px", padding: "0 18px", border: "1px solid #111111", borderRadius: "10px", background: "#111111", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              <HiOutlinePlus size={18} />
              {saving ? "Saving..." : "Add Coupon"}
            </button>
          </AdminToolbar>
        </>
      )}
    >
      <form id="coupon-form" onSubmit={createCoupon} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px", marginBottom: "24px" }}>
        <input placeholder="WELCOME10" value={form.code} onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value }))} style={inputStyle} required />
        <select value={form.type} onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))} style={inputStyle}>
          <option value="percent">Percent</option>
          <option value="flat">Flat</option>
        </select>
        <input placeholder="Value" value={form.value} onChange={(event) => setForm((prev) => ({ ...prev, value: event.target.value }))} style={inputStyle} required />
        <input placeholder="Minimum amount" value={form.minimumAmount} onChange={(event) => setForm((prev) => ({ ...prev, minimumAmount: event.target.value }))} style={inputStyle} />
        <input placeholder="Usage limit" value={form.usageLimit} onChange={(event) => setForm((prev) => ({ ...prev, usageLimit: event.target.value }))} style={inputStyle} />
        <input type="date" value={form.startsAt} onChange={(event) => setForm((prev) => ({ ...prev, startsAt: event.target.value }))} style={inputStyle} />
        <input type="date" value={form.endsAt} onChange={(event) => setForm((prev) => ({ ...prev, endsAt: event.target.value }))} style={inputStyle} />
      </form>

      {loading ? (
        <LoadingState message="Loading coupons..." />
      ) : filteredCoupons.length === 0 ? (
        <EmptyState title="No coupons found" description="Create a promo code to start campaigns." icon={HiOutlineTicket} />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px" }}>
          {filteredCoupons.map((coupon) => {
            const status = getCouponStatus(coupon);
            const statusColor = status === "ACTIVE" ? "#166534" : status === "EXPIRED" ? "#991b1b" : "#d97706";
            return (
              <article key={coupon.id} style={{ border: "1px solid #7f7f7f", borderRadius: "14px", padding: "18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                    <span style={{ width: "42px", height: "42px", display: "grid", placeItems: "center", background: "#f5f5f5", borderRadius: "10px" }}><HiOutlineTicket size={20} /></span>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "18px" }}>{coupon.code}</h2>
                      <p style={{ margin: "4px 0 0", color: "#666666" }}>
                        {coupon.type === "percent" ? `${coupon.value}% off` : `Rs. ${coupon.value} off`}
                      </p>
                    </div>
                  </div>
                  <strong style={{ color: statusColor }}>{status}</strong>
                </div>
                <div style={{ marginTop: "16px", background: "#f7f7f7", borderRadius: "10px", padding: "12px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <span>Min: Rs. {coupon.minimumAmount || 0}</span>
                  <span>Used: {coupon.used || 0}{coupon.usageLimit ? `/${coupon.usageLimit}` : ""}</span>
                  <span>Valid: {coupon.startsAt || "Anytime"} to {coupon.endsAt || "No end"}</span>
                  <span>{coupon.type}</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 38px 38px", gap: "8px", marginTop: "14px" }}>
                  <button type="button" onClick={() => navigator.clipboard?.writeText(coupon.code)} style={inputStyle}>Copy</button>
                  <button type="button" onClick={() => toggleCoupon(coupon)} style={inputStyle} aria-label="Toggle coupon"><HiOutlinePower size={16} /></button>
                  <button type="button" onClick={() => requestDeleteCoupon(coupon.id)} style={{ ...inputStyle, color: "#b91c1c" }} aria-label="Delete coupon"><HiOutlineTrash size={16} /></button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <DeleteDialog
        isOpen={deleteDialogOpen}
        title="Delete coupon"
        message="This will remove the selected coupon from the storefront offers."
        confirmLabel="Delete"
        onConfirm={confirmDeleteCoupon}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPendingDeleteId(null);
        }}
      />
    </AdminPage>
  );
}
