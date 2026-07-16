"use client";

import { useState } from "react";
import Image from "next/image";
import { Edit, Trash2 } from "lucide-react";
import { COLORS } from "@/constants/colors";
import Button from "@/components/shared/Button";

const CategoryTable = ({ categories, onEdit, onDelete, loading = false }) => {
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedCategories = [...categories].sort((a, b) => {
    let comparison = 0;
    
    if (typeof a[sortField] === "string") {
      comparison = a[sortField].localeCompare(b[sortField]);
    } else {
      comparison = a[sortField] - b[sortField];
    }
    
    return sortDirection === "asc" ? comparison : -comparison;
  });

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
        Loading categories...
      </div>
    );
  }

  if (categories.length === 0) {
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
        No categories found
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
                onClick={() => handleSort("name")}
              >
                Name {sortField === "name" && (sortDirection === "asc" ? "↑" : "↓")}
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
                Image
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
                onClick={() => handleSort("order")}
              >
                Order {sortField === "order" && (sortDirection === "asc" ? "↑" : "↓")}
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
                onClick={() => handleSort("isActive")}
              >
                Status {sortField === "isActive" && (sortDirection === "asc" ? "↑" : "↓")}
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
            {sortedCategories.map((category) => (
              <tr
                key={category.id}
                style={{
                  borderBottom: `1px solid ${COLORS.border}`,
                }}
              >
                <td style={{ padding: "16px" }}>
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      color: COLORS.text.primary,
                      marginBottom: "4px",
                    }}
                  >
                    {category.name}
                  </div>
                  <div style={{ fontSize: "12px", color: COLORS.text.secondary }}>
                    {category.slug}
                  </div>
                </td>
                <td style={{ padding: "16px" }}>
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      position: "relative",
                      borderRadius: "4px",
                      overflow: "hidden",
                      backgroundColor: COLORS.background.secondary,
                    }}
                  >
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        style={{ objectFit: "cover" }}
                        sizes="48px"
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "10px",
                          color: COLORS.text.secondary,
                        }}
                      >
                        No img
                      </div>
                    )}
                  </div>
                </td>
                <td style={{ padding: "16px" }}>
                  <div style={{ fontSize: "14px", color: COLORS.text.primary }}>
                    {category.order}
                  </div>
                </td>
                <td style={{ padding: "16px" }}>
                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: "4px",
                      fontSize: "12px",
                      fontWeight: "500",
                      backgroundColor: category.isActive ? `${COLORS.success}20` : `${COLORS.error}20`,
                      color: category.isActive ? COLORS.success : COLORS.error,
                    }}
                  >
                    {category.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td style={{ padding: "16px", textAlign: "right" }}>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="small"
                        onClick={() => onEdit(category)}
                        style={{ padding: "8px" }}
                      >
                        <Edit size={16} />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="small"
                        onClick={() => onDelete(category)}
                        style={{ padding: "8px", color: COLORS.error }}
                      >
                        <Trash2 size={16} />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CategoryTable;
