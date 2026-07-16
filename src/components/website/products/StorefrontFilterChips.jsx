"use client";

import { HiOutlineXMark } from "react-icons/hi2";
import colors from "@/theme/colors";
import radius from "@/theme/radius";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

export default function StorefrontFilterChips({ filters = [], onRemoveFilter, onClearAll }) {
  if (!filters.length) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
      {filters.map((filter) => (
        <button
          key={filter.id}
          type="button"
          onClick={() => onRemoveFilter?.(filter.id)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            border: `1px solid ${colors.borderSoft}`,
            borderRadius: radius.pill,
            background: colors.surfaceAlt,
            color: colors.text,
            padding: "8px 12px",
            cursor: "pointer",
            fontFamily: typography.fontFamilySans,
            fontSize: typography.captionSize,
            fontWeight: typography.fontWeightSemibold,
          }}
        >
          <span>{filter.label}</span>
          <HiOutlineXMark size={14} />
        </button>
      ))}

      <button
        type="button"
        onClick={onClearAll}
        style={{
          border: "none",
          background: "transparent",
          color: colors.textSecondary,
          padding: 0,
          cursor: "pointer",
          fontFamily: typography.fontFamilySans,
          fontSize: typography.captionSize,
          fontWeight: typography.fontWeightSemibold,
          textDecoration: "underline",
        }}
      >
        Clear all
      </button>
    </div>
  );
}
