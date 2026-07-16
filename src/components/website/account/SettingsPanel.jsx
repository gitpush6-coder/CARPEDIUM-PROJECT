"use client";

import { HiOutlineLockClosed, HiOutlineBell, HiOutlineArrowRightOnRectangle } from "react-icons/hi2";

export default function SettingsPanel({ onLogout }) {
  return (
    <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
      <h3 style={{ margin: "0 0 16px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Settings</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><HiOutlineLockClosed size={16} color="#111111" /><span style={{ fontWeight: 700, color: "#111111" }}>Change Password</span></div>
          <button type="button" style={{ border: "1px solid #111111", background: "#ffffff", color: "#111111", borderRadius: "4px", padding: "8px 12px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>Update</button>
        </div>
        <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><HiOutlineBell size={16} color="#111111" /><span style={{ fontWeight: 700, color: "#111111" }}>Notification Preferences</span></div>
          <button type="button" style={{ border: "1px solid #111111", background: "#ffffff", color: "#111111", borderRadius: "4px", padding: "8px 12px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>Manage</button>
        </div>
        <div style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><HiOutlineArrowRightOnRectangle size={16} color="#111111" /><span style={{ fontWeight: 700, color: "#111111" }}>Logout</span></div>
          <button type="button" onClick={onLogout} style={{ border: "1px solid #111111", background: "#111111", color: "#ffffff", borderRadius: "4px", padding: "8px 12px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>Sign Out</button>
        </div>
      </div>
    </section>
  );
}
