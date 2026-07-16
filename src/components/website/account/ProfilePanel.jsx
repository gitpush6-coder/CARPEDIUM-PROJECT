"use client";

import { HiOutlineCamera, HiOutlinePhone, HiOutlineEnvelope, HiOutlineMapPin } from "react-icons/hi2";

export default function ProfilePanel({ user, form, onChange, onSave, saving, message }) {
  return (
    <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "center", flexWrap: "wrap", marginBottom: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "#f2f2ea", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <HiOutlineCamera size={22} color="#111111" />
          </div>
          <div>
            <h3 style={{ margin: 0, fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>{user?.displayName || user?.email || "Customer"}</h3>
            <div style={{ fontSize: "13px", color: "#666666" }}>{user?.email || "No email on file"}</div>
          </div>
        </div>
        <button type="button" onClick={onSave} style={{ border: "1px solid #111111", background: "#111111", color: "#ffffff", borderRadius: "4px", padding: "10px 16px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
          {saving ? "Saving..." : "Edit Profile"}
        </button>
      </div>

      <div style={{ display: "grid", gap: "12px" }}>
        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ fontSize: "13px", color: "#444444" }}>Name</span>
          <input value={form.displayName || ""} onChange={(event) => onChange("displayName", event.target.value)} style={{ width: "100%", minHeight: "46px", border: "1px solid #d8d8ce", borderRadius: "4px", padding: "10px 12px", background: "#ffffff", color: "#111111", fontFamily: "Times New Roman, serif", fontSize: "14px" }} />
        </label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
          <label style={{ display: "grid", gap: "6px" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#444444" }}><HiOutlineEnvelope size={14} /> Email</span>
            <input value={form.email || ""} onChange={(event) => onChange("email", event.target.value)} style={{ width: "100%", minHeight: "46px", border: "1px solid #d8d8ce", borderRadius: "4px", padding: "10px 12px", background: "#ffffff", color: "#111111", fontFamily: "Times New Roman, serif", fontSize: "14px" }} />
          </label>
          <label style={{ display: "grid", gap: "6px" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#444444" }}><HiOutlinePhone size={14} /> Phone</span>
            <input value={form.phone || ""} onChange={(event) => onChange("phone", event.target.value)} style={{ width: "100%", minHeight: "46px", border: "1px solid #d8d8ce", borderRadius: "4px", padding: "10px 12px", background: "#ffffff", color: "#111111", fontFamily: "Times New Roman, serif", fontSize: "14px" }} />
          </label>
        </div>
        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#444444" }}><HiOutlineMapPin size={14} /> Address</span>
          <textarea rows={4} value={form.address || ""} onChange={(event) => onChange("address", event.target.value)} style={{ width: "100%", border: "1px solid #d8d8ce", borderRadius: "4px", padding: "10px 12px", background: "#ffffff", color: "#111111", fontFamily: "Times New Roman, serif", fontSize: "14px", resize: "vertical" }} />
        </label>
        {message ? <div style={{ color: message.includes("Unable") ? "#b91c1c" : "#166534", fontSize: "14px" }}>{message}</div> : null}
      </div>
    </section>
  );
}
