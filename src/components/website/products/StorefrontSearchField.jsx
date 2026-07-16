"use client";

import { useMemo, useState } from "react";
import { HiOutlineMagnifyingGlass, HiOutlineXMark } from "react-icons/hi2";
import colors from "@/theme/colors";
import radius from "@/theme/radius";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

export default function StorefrontSearchField({
  value = "",
  onChange,
  onSubmit,
  suggestions = [],
  placeholder = "Search products",
  emptyStateLabel = "Try a product name, category, or color.",
}) {
  const [isFocused, setIsFocused] = useState(false);
  const normalizedValue = String(value || "").trim().toLowerCase();

  const visibleSuggestions = useMemo(() => {
    if (!normalizedValue) {
      return suggestions.slice(0, 6);
    }

    return suggestions
      .filter((suggestion) => {
        const label = String(suggestion.label || suggestion.value || "").toLowerCase();
        return label.includes(normalizedValue);
      })
      .slice(0, 6);
  }, [normalizedValue, suggestions]);

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onSubmit?.(value);
    }
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          border: `1px solid ${colors.borderSoft}`,
          borderRadius: radius.lg,
          padding: `0 ${spacing.sm}`,
          background: colors.surfaceAlt,
          minHeight: "48px",
        }}
      >
        <HiOutlineMagnifyingGlass size={18} color={colors.textSecondary} />
        <input
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 120)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            background: "transparent",
            height: "46px",
            color: colors.text,
            fontFamily: typography.fontFamilySans,
            fontSize: typography.bodySize,
          }}
        />
        {value ? (
          <button
            type="button"
            onMouseDown={(event) => {
              event.preventDefault();
              onChange?.("");
            }}
            style={{
              border: "none",
              background: "transparent",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: colors.textSecondary,
            }}
            aria-label="Clear search"
          >
            <HiOutlineXMark size={18} />
          </button>
        ) : null}
      </div>

      {isFocused ? (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            background: colors.background,
            border: `1px solid ${colors.borderSoft}`,
            borderRadius: radius.lg,
            boxShadow: "0 16px 40px rgba(0, 0, 0, 0.08)",
            zIndex: 30,
            overflow: "hidden",
          }}
        >
          {!normalizedValue ? (
            <div style={{ padding: `${spacing.sm} ${spacing.md}`, color: colors.textSecondary, fontFamily: typography.fontFamilySans, fontSize: typography.bodySize }}>
              {emptyStateLabel}
            </div>
          ) : visibleSuggestions.length === 0 ? (
            <div style={{ padding: `${spacing.sm} ${spacing.md}`, color: colors.textSecondary, fontFamily: typography.fontFamilySans, fontSize: typography.bodySize }}>
              No suggestions found for “{value}”.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {visibleSuggestions.map((suggestion, index) => {
                const label = suggestion.label || suggestion.value || "";
                const valueToSubmit = suggestion.value || suggestion.label || "";

                return (
                  <button
                    key={`${label}-${index}`}
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      onChange?.(valueToSubmit);
                      onSubmit?.(valueToSubmit);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: `${spacing.sm} ${spacing.md}`,
                      border: "none",
                      background: colors.background,
                      color: colors.text,
                      cursor: "pointer",
                      textAlign: "left",
                      fontFamily: typography.fontFamilySans,
                      fontSize: typography.bodySize,
                    }}
                  >
                    <span>{label}</span>
                    {suggestion.meta ? <span style={{ color: colors.textSecondary, fontSize: typography.captionSize }}>{suggestion.meta}</span> : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
