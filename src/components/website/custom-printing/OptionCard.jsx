"use client";

export default function OptionCard({ selected, label, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: selected ? "1px solid #111111" : "1px solid #d8d8ce",
        borderRadius: "4px",
        background: selected ? "#111111" : "#ffffff",
        color: selected ? "#ffffff" : "#111111",
        padding: "14px",
        textAlign: "left",
        cursor: "pointer",
        fontFamily: "Times New Roman, serif",
        transition: "all 0.2s ease",
      }}
    >
      <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "4px" }}>{label}</div>
      {description ? <div style={{ fontSize: "12px", opacity: selected ? 0.95 : 0.8 }}>{description}</div> : null}
    </button>
  );
}
