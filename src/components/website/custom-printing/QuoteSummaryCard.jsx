"use client";

import Image from "next/image";

export default function QuoteSummaryCard({ selectedService, product, size, color, quantity, notes, estimatedTotal, preview }) {
  const summaryItems = [
    { label: "Product", value: product },
    { label: "Service", value: selectedService?.name || "Custom Printing" },
    { label: "Size", value: size },
    { label: "Color", value: color },
    { label: "Quantity", value: quantity },
    { label: "Notes", value: notes || "No special notes added" },
  ];

  return (
    <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
      <h2 style={{ margin: "0 0 14px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Quote Summary</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
        {summaryItems.map((item) => (
          <div key={item.label} style={{ display: "flex", justifyContent: "space-between", gap: "12px", fontSize: "14px", color: "#444444" }}>
            <span>{item.label}</span>
            <span style={{ textAlign: "right", fontWeight: 700, color: "#111111", maxWidth: "200px" }}>{item.value}</span>
          </div>
        ))}
      </div>
      <div style={{ borderTop: "1px solid #e5e5dc", paddingTop: "12px", marginBottom: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <span style={{ color: "#666666" }}>Estimated Price</span>
          <span style={{ fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Rs. {Number(estimatedTotal || 0).toLocaleString("en-IN")}</span>
        </div>
        <div style={{ fontSize: "12px", color: "#777777" }}>Estimate may vary based on artwork complexity and final production requirements.</div>
      </div>
      {preview ? (
        <div style={{ marginTop: "12px" }}>
          <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#888888", marginBottom: "8px" }}>Design Preview</div>
          <Image src={preview} alt="Design preview" width={600} height={220} style={{ width: "100%", maxHeight: "220px", objectFit: "contain", border: "1px solid #e5e5dc", borderRadius: "4px" }} />
        </div>
      ) : null}
    </div>
  );
}
