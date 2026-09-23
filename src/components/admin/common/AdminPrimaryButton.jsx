"use client";

import { HiOutlinePlus } from "react-icons/hi2";

export default function AdminPrimaryButton({ children, onClick, type = "button", disabled = false, form }) {
  return (
    <button
      type={type}
      form={form}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = "#000000";
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = "#111111";
      }}
      style={{
        height: "48px",
        padding: "0 18px",
        borderRadius: "10px",
        background: "#111111",
        color: "#ffffff",
        border: "1px solid #111111",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontFamily: "Times New Roman, serif",
        fontSize: "16px",
        fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.2s ease",
        opacity: disabled ? 0.55 : 1,
        outline: "none",
        lineHeight: 1,
        minWidth: "fit-content",
      }}
    >
      <HiOutlinePlus size={18} />
      {children}
    </button>
  );
}
