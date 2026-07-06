"use client";

import { useState } from "react";
import { Eye, MoreHorizontal } from "lucide-react";
import { COLORS } from "@/constants/colors";
import { formatPrice } from "@/utils/formatPrice";
import Button from "@/components/common/Button";

const OrderTable = ({ orders, onView, loading = false }) => {
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedOrders = [...orders].sort((a, b) => {
    let comparison = 0;
    
    if (sortField === "createdAt" && a.createdAt && b.createdAt) {
      comparison = a.createdAt.toDate() - b.createdAt.toDate();
    } else if (typeof a[sortField] === "string") {
      comparison = a[sortField].localeCompare(b[sortField]);
    } else {
      comparison = a[sortField] - b[sortField];
    }
    
    return sortDirection === "asc" ? comparison : -comparison;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return { bg: `${COLORS.warning}20`, text: COLORS.warning };
      case "processing":
        return { bg: `${COLORS.info}20`, text: COLORS.info };
      case "shipped":
        return { bg: `${COLORS.primary}20`, text: COLORS.primary };
      case "delivered":
        return { bg: `${COLORS.success}20`, text: COLORS.success };
      case "cancelled":
        return { bg: `${COLORS.error}20`, text: COLORS.error };
      default:
        return { bg: `${COLORS.text.secondary}20`, text: COLORS.text.secondary };
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case "paid":
        return { bg: `${COLORS.success}20`, text: COLORS.success };
      case "pending":
        return { bg: `${COLORS.warning}20`, text: COLORS.warning };
      case "failed":
        return { bg: `${COLORS.error}20`, text: COLORS.error };
      default:
        return { bg: `${COLORS.text.secondary}20`, text: COLORS.text.secondary };
    }
  };

  if (loading) {
    return (
      <div
        style={{
          padding: "48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: COLORS.text.secondary,
        }}
      >
        Loading orders...
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div
        style={{
          padding: "48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: COLORS.text.secondary,
        }}
      >
        No orders found
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: COLORS.background.primary,
        border: `1px solid ${COLORS.border}`,
        borderRadius: "12px",
        overflow: "hidden",
      }}
    >
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr
              style={{
                borderBottom: `1px solid ${COLORS.border}`,
                backgroundColor: COLORS.background.secondary,
              }}
            >
              <th
                style={{
                  padding: "16px",
                  textAlign: "left",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: COLORS.text.secondary,
                  textTransform: "uppercase",
                  cursor: "pointer",
                  userSelect: "none",
                }}
                onClick={() => handleSort("createdAt")}
              >
                Date {sortField === "createdAt" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th
                style={{
                  padding: "16px",
                  textAlign: "left",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: COLORS.text.secondary,
                  textTransform: "uppercase",
                }}
              >
                Order ID
              </th>
              <th
                style={{
                  padding: "16px",
                  textAlign: "left",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: COLORS.text.secondary,
                  textTransform: "uppercase",
                }}
              >
                Customer
              </th>
              <th
                style={{
                  padding: "16px",
                  textAlign: "left",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: COLORS.text.secondary,
                  textTransform: "uppercase",
                  cursor: "pointer",
                  userSelect: "none",
                }}
                onClick={() => handleSort("totalAmount")}
              >
                Total {sortField === "totalAmount" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th
                style={{
                  padding: "16px",
                  textAlign: "left",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: COLORS.text.secondary,
                  textTransform: "uppercase",
                }}
              >
                Payment
              </th>
              <th
                style={{
                  padding: "16px",
                  textAlign: "left",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: COLORS.text.secondary,
                  textTransform: "uppercase",
                  cursor: "pointer",
                  userSelect: "none",
                }}
                onClick={() => handleSort("status")}
              >
                Status {sortField === "status" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th
                style={{
                  padding: "16px",
                  textAlign: "right",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: COLORS.text.secondary,
                  textTransform: "uppercase",
                }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedOrders.map((order) => {
              const statusColors = getStatusColor(order.status);
              const paymentColors = getPaymentStatusColor(order.paymentStatus);
              
              return (
                <tr
                  key={order.id}
                  style={{
                    borderBottom: `1px solid ${COLORS.border}`,
                  }}
                >
                  <td style={{ padding: "16px" }}>
                    <div style={{ fontSize: "14px", color: COLORS.text.primary }}>
                      {order.createdAt?.toDate()?.toLocaleDateString()}
                    </div>
                  </td>
                  <td style={{ padding: "16px" }}>
                    <div style={{ fontSize: "14px", fontWeight: "500", color: COLORS.text.primary }}>
                      {order.id.slice(-8)}
                    </div>
                  </td>
                  <td style={{ padding: "16px" }}>
                    <div style={{ fontSize: "14px", color: COLORS.text.primary }}>
                      {order.shippingAddress?.name || "Guest"}
                    </div>
                    <div style={{ fontSize: "12px", color: COLORS.text.secondary }}>
                      {order.shippingAddress?.email || ""}
                    </div>
                  </td>
                  <td style={{ padding: "16px" }}>
                    <div style={{ fontSize: "14px", fontWeight: "500", color: COLORS.text.primary }}>
                      {formatPrice(order.totalAmount)}
                    </div>
                  </td>
                  <td style={{ padding: "16px" }}>
                    <span
                      style={{
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontSize: "12px",
                        fontWeight: "500",
                        backgroundColor: paymentColors.bg,
                        color: paymentColors.text,
                      }}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td style={{ padding: "16px" }}>
                    <span
                      style={{
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontSize: "12px",
                        fontWeight: "500",
                        backgroundColor: statusColors.bg,
                        color: statusColors.text,
                      }}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td style={{ padding: "16px", textAlign: "right" }}>
                    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                      {onView && (
                        <Button
                          variant="ghost"
                          size="small"
                          onClick={() => onView(order)}
                          style={{ padding: "8px" }}
                        >
                          <Eye size={16} />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="small"
                        style={{ padding: "8px" }}
                      >
                        <MoreHorizontal size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderTable;
