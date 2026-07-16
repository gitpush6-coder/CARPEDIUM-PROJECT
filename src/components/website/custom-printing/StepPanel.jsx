"use client";

import { useMemo } from "react";

export default function StepPanel({ step, title, description, children, compact = false }) {
  const headerStyle = useMemo(
    () => ({
      display: "flex",
      gap: "12px",
      alignItems: "flex-start",
      marginBottom: compact ? "12px" : "16px",
    }),
    [compact]
  );

  return (
    <section
      style={{
        border: "1px solid #d8d8ce",
        borderRadius: "4px",
        background: "#ffffff",
        padding: compact ? "18px" : "24px",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)",
      }}
    >
      <div style={headerStyle}>
        <div
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#111111",
            color: "#ffffff",
            fontFamily: "Times New Roman, serif",
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {step}
        </div>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ margin: "0 0 4px", fontFamily: "Times New Roman, serif", fontSize: compact ? "18px" : "20px", fontWeight: 700, color: "#111111" }}>{title}</h2>
          {description ? <p style={{ margin: 0, color: "#666666", lineHeight: 1.6, fontSize: "14px" }}>{description}</p> : null}
        </div>
      </div>
      <div>{children}</div>
    </section>
  );
}
