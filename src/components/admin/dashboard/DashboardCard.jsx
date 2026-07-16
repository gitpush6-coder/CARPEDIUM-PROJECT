"use client";

import { COLORS } from "@/constants/colors";
import { formatPrice } from "@/utils/formatPrice";

const DashboardCard = ({ title, value, icon: Icon, trend, trendValue, color = COLORS.primary }) => {
  const trendColor = trend === "up" ? COLORS.success : trend === "down" ? COLORS.error : COLORS.text.secondary;

  return (
    <div
      style={{
        padding: "24px",
        backgroundColor: COLORS.background.primary,
        border: `1px solid ${COLORS.border}`,
        borderRadius: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "500",
              color: COLORS.text.secondary,
              margin: 0,
              marginBottom: "8px",
            }}
          >
            {title}
          </h3>
          <div
            style={{
              fontSize: "28px",
              fontWeight: "700",
              color: COLORS.text.primary,
              margin: 0,
            }}
          >
            {typeof value === "number" ? formatPrice(value) : value}
          </div>
        </div>
        {Icon && (
          <div
            style={{
              padding: "12px",
              backgroundColor: `${color}20`,
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon size={24} color={color} />
          </div>
        )}
      </div>

      {trend && trendValue && (
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <span style={{ fontSize: "12px", color: trendColor, fontWeight: "500" }}>
            {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"} {trendValue}
          </span>
          <span style={{ fontSize: "12px", color: COLORS.text.secondary }}>
            from last month
          </span>
        </div>
      )}
    </div>
  );
};

export default DashboardCard;
