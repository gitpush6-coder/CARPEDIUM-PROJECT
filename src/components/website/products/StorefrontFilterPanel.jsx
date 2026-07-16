"use client";

import { HiOutlineAdjustmentsHorizontal } from "react-icons/hi2";
import colors from "@/theme/colors";
import radius from "@/theme/radius";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

const selectStyle = {
  width: "100%",
  border: `1px solid ${colors.borderSoft}`,
  borderRadius: radius.md,
  padding: "10px 12px",
  background: colors.background,
  color: colors.text,
  fontSize: typography.bodySize,
  fontFamily: typography.fontFamilySans,
  outline: "none",
};

const labelStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  fontSize: typography.captionSize,
  fontWeight: typography.fontWeightSemibold,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  color: colors.textSecondary,
};

export default function StorefrontFilterPanel({
  categories = [],
  filterOptions = {},
  selectedCategoryValue = "",
  categoryFilter = "",
  onCategoryChange,
  brandFilter = "",
  onBrandChange,
  sizeFilter = "",
  onSizeChange,
  colorFilter = "",
  onColorChange,
  priceFilter = "",
  onPriceChange,
  availabilityFilter = "",
  onAvailabilityChange,
  onClearFilters,
  title = "Filters",
  compact = false,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: spacing.md }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h2 style={{ margin: 0, fontSize: compact ? "16px" : "18px", fontFamily: typography.fontFamily, fontWeight: typography.fontWeightSemibold, textTransform: "uppercase", letterSpacing: "0.5px", color: colors.text }}>
          {title}
        </h2>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: colors.textSecondary, fontSize: typography.captionSize, fontFamily: typography.fontFamilySans }}>
          <HiOutlineAdjustmentsHorizontal size={14} />
          refine
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <label style={labelStyle}>
          Category
          <select value={categoryFilter || selectedCategoryValue || ""} onChange={(event) => onCategoryChange?.(event.target.value)} style={selectStyle}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug || category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label style={labelStyle}>
          Brand
          <select value={brandFilter} onChange={(event) => onBrandChange?.(event.target.value)} style={selectStyle}>
            <option value="">All brands</option>
            {filterOptions.brands?.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </label>

        <label style={labelStyle}>
          Price Range
          <select value={priceFilter} onChange={(event) => onPriceChange?.(event.target.value)} style={selectStyle}>
            <option value="">All prices</option>
            <option value="0-499">Under Rs. 500</option>
            <option value="500-999">Rs. 500 - 999</option>
            <option value="1000-1999">Rs. 1,000 - 1,999</option>
            <option value="2000-">Rs. 2,000+</option>
          </select>
        </label>

        <label style={labelStyle}>
          Size
          <select value={sizeFilter} onChange={(event) => onSizeChange?.(event.target.value)} style={selectStyle}>
            <option value="">All sizes</option>
            {filterOptions.sizes?.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <label style={labelStyle}>
          Color
          <select value={colorFilter} onChange={(event) => onColorChange?.(event.target.value)} style={selectStyle}>
            <option value="">All colors</option>
            {filterOptions.colors?.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
        </label>

        <label style={labelStyle}>
          Availability
          <select value={availabilityFilter} onChange={(event) => onAvailabilityChange?.(event.target.value)} style={selectStyle}>
            <option value="">All items</option>
            <option value="in-stock">In stock</option>
            <option value="out-of-stock">Out of stock</option>
          </select>
        </label>
      </div>

      <button
        type="button"
        onClick={onClearFilters}
        style={{
          border: `1px solid ${colors.borderSoft}`,
          borderRadius: radius.pill,
          background: colors.background,
          color: colors.text,
          padding: "10px 14px",
          cursor: "pointer",
          alignSelf: "flex-start",
          fontSize: typography.captionSize,
          fontWeight: typography.fontWeightSemibold,
          fontFamily: typography.fontFamily,
        }}
      >
        Reset filters
      </button>
    </div>
  );
}
