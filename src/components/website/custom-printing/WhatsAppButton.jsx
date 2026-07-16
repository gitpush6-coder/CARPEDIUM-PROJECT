"use client";

export default function WhatsAppButton({ href, children = "WhatsApp Inquiry" }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "42px", padding: "0 18px", background: "#166534", color: "#ffffff", borderRadius: "8px" }}>
      {children}
    </a>
  );
}
