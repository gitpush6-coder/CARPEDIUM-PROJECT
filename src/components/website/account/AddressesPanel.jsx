"use client";

import { useMemo } from "react";
import { HiOutlineMapPin, HiOutlinePlusCircle, HiOutlinePencil, HiOutlineTrash } from "react-icons/hi2";

export default function AddressesPanel({ addresses = [], onAdd, onEdit, onDelete }) {
  const savedAddresses = useMemo(() => addresses.length ? addresses : [{ id: "default", name: "Default Address", line1: "123 Main Street", city: "New Delhi", pincode: "110001", phone: "+91 9876543210" }], [addresses]);

  return (
    <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "center", flexWrap: "wrap", marginBottom: "16px" }}>
        <h3 style={{ margin: 0, fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Saved Addresses</h3>
        <button type="button" onClick={onAdd} style={{ border: "1px solid #111111", background: "#111111", color: "#ffffff", borderRadius: "4px", padding: "10px 14px", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "8px", fontFamily: "Times New Roman, serif", fontWeight: 700 }}><HiOutlinePlusCircle size={16} /> Add Address</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {savedAddresses.map((address) => (
          <div key={address.id} style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "14px", display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
              <div style={{ width: "38px", height: "38px", borderRadius: "50%", background: "#f2f2ea", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><HiOutlineMapPin size={18} color="#111111" /></div>
              <div>
                <div style={{ fontWeight: 700, color: "#111111" }}>{address.name || "Address"}</div>
                <div style={{ marginTop: "4px", fontSize: "14px", color: "#444444" }}>{address.line1 || address.address || "No address saved"}</div>
                <div style={{ fontSize: "14px", color: "#444444" }}>{address.city || ""}{address.city && (address.pincode || address.postalCode) ? ", " : ""}{address.pincode || address.postalCode || ""}</div>
                <div style={{ fontSize: "14px", color: "#444444" }}>{address.phone || ""}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button" onClick={() => onEdit(address)} style={{ border: "1px solid #d8d8ce", background: "#ffffff", color: "#111111", borderRadius: "4px", padding: "8px 10px", cursor: "pointer" }}><HiOutlinePencil size={16} /></button>
              <button type="button" onClick={() => onDelete(address)} style={{ border: "1px solid #d8d8ce", background: "#ffffff", color: "#111111", borderRadius: "4px", padding: "8px 10px", cursor: "pointer" }}><HiOutlineTrash size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
