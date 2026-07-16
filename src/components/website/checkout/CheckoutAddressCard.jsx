"use client";

import { HiOutlineCheckCircle, HiOutlinePencilSquare } from "react-icons/hi2";

export default function CheckoutAddressCard({ address, isSelected, onSelect, onEdit }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      style={{
        width: "100%",
        border: isSelected ? "1px solid #111111" : "1px solid #d8d8ce",
        background: isSelected ? "#f8f8f2" : "#ffffff",
        borderRadius: "4px",
        padding: "16px",
        textAlign: "left",
        cursor: "pointer",
        boxShadow: isSelected ? "0 10px 24px rgba(0, 0, 0, 0.05)" : "none",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
          {isSelected && <HiOutlineCheckCircle size={18} color="#111111" />}
          <span style={{ fontFamily: "Times New Roman, serif", fontSize: "15px", fontWeight: 700, color: "#111111" }}>
            {address.type || "Saved Address"}
          </span>
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onEdit(address);
          }}
          style={{ border: "none", background: "transparent", color: "#111111", cursor: "pointer", fontFamily: "Times New Roman, serif", fontSize: "14px", fontWeight: 700 }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <HiOutlinePencilSquare size={14} /> Edit
          </span>
        </button>
      </div>
      <div style={{ fontFamily: "Times New Roman, serif", fontSize: "14px", color: "#444444", lineHeight: 1.6 }}>
        <div style={{ fontWeight: 700, color: "#111111", marginBottom: "2px" }}>{address.fullName}</div>
        <div>{address.line1}</div>
        {address.line2 && <div>{address.line2}</div>}
        <div>{address.city}, {address.state} - {address.pincode}</div>
        <div>{address.phone}</div>
      </div>
    </button>
  );
}
