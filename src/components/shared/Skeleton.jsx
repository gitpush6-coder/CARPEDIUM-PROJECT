"use client";

import { useViewportFlags } from "@/lib/useViewportFlags";
import colors from "@/theme/colors";
import radius from "@/theme/radius";

const shimmer = {
  background: `linear-gradient(90deg, ${colors.surfaceAlt} 25%, ${colors.borderSoft} 50%, ${colors.surfaceAlt} 75%)`,
  backgroundSize: "200% 100%",
  animation: "shimmer 1.5s infinite",
};

export function ProductSkeleton() {
  const { isMax480 } = useViewportFlags();

  return (
    <div style={{ border: `1px solid ${colors.borderSoft}`, background: colors.background }}>
      <div style={{ position: "relative", paddingBottom: "125%" }}>
        <div style={{ position: "absolute", inset: 0, ...shimmer }} />
      </div>
      <div style={{ padding: isMax480 ? "12px" : "16px" }}>
        <div style={{ height: "12px", width: "60%", ...shimmer, marginBottom: "8px", borderRadius: radius.sm }} />
        <div style={{ height: "12px", width: "40%", ...shimmer, borderRadius: radius.sm }} />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ columns = 5 }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, index) => (
        <td key={index} style={{ padding: "12px" }}>
          <div style={{ height: "14px", width: "80%", ...shimmer, borderRadius: radius.sm }} />
        </td>
      ))}
    </tr>
  );
}

export function OrderSkeleton() {
  return (
    <div style={{ border: `1px solid ${colors.borderSoft}`, padding: "16px", marginBottom: "12px" }}>
      <div style={{ height: "14px", width: "40%", ...shimmer, marginBottom: "8px", borderRadius: radius.sm }} />
      <div style={{ height: "14px", width: "70%", ...shimmer, marginBottom: "8px", borderRadius: radius.sm }} />
      <div style={{ height: "14px", width: "50%", ...shimmer, borderRadius: radius.sm }} />
    </div>
  );
}

export function SearchResultSkeleton() {
  return (
    <div style={{ display: "flex", gap: "16px", padding: "16px 0", borderBottom: `1px solid ${colors.borderSoft}` }}>
      <div style={{ width: "100px", height: "100px", flexShrink: 0, ...shimmer, borderRadius: radius.sm }} />
      <div style={{ flex: 1 }}>
        <div style={{ height: "14px", width: "70%", ...shimmer, marginBottom: "8px", borderRadius: radius.sm }} />
        <div style={{ height: "14px", width: "40%", ...shimmer, borderRadius: radius.sm }} />
      </div>
    </div>
  );
}

if (typeof window !== "undefined") {
  const style = document.createElement("style");
  style.textContent = `@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`;
  document.head.appendChild(style);
}