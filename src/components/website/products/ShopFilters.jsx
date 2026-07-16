"use client";

import { HiXMark } from "react-icons/hi2";
import { useViewportFlags } from "@/lib/useViewportFlags";
import colors from "@/theme/colors";
import radius from "@/theme/radius";
import spacing from "@/theme/spacing";
import StorefrontFilterPanel from "./StorefrontFilterPanel";

export default function ShopFilters({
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
  isMobileOpen = false,
  onClose,
}) {
  const { isMax768 } = useViewportFlags();
  const isMobile = isMax768;

  const filtersContent = (
    <div style={{ display: "flex", flexDirection: "column", gap: spacing.md }}>
      {isMobile && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
          <button type="button" onClick={onClose} style={{ border: "none", background: "transparent", cursor: "pointer", padding: 0, display: "inline-flex" }} aria-label="Close filters">
            <HiXMark size={20} color={colors.text} />
          </button>
        </div>
      )}

      <StorefrontFilterPanel
        categories={categories}
        filterOptions={filterOptions}
        selectedCategoryValue={selectedCategoryValue}
        categoryFilter={categoryFilter}
        onCategoryChange={onCategoryChange}
        brandFilter={brandFilter}
        onBrandChange={onBrandChange}
        sizeFilter={sizeFilter}
        onSizeChange={onSizeChange}
        colorFilter={colorFilter}
        onColorChange={onColorChange}
        priceFilter={priceFilter}
        onPriceChange={onPriceChange}
        availabilityFilter={availabilityFilter}
        onAvailabilityChange={onAvailabilityChange}
        onClearFilters={onClearFilters}
        compact={isMobile}
      />
    </div>
  );

  if (isMobile) {
    return (
      <>
        <div
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.25)",
            zIndex: 30,
            display: isMobileOpen ? "block" : "none",
          }}
        />
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "min(320px, 88vw)",
            height: "100vh",
            background: colors.background,
            zIndex: 31,
            padding: spacing.lg,
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
            transform: isMobileOpen ? "translateX(0)" : "translateX(-100%)",
            transition: "transform 0.25s ease",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: spacing.md,
          }}
        >
          {filtersContent}
        </div>
      </>
    );
  }

  return (
    <aside
      style={{
        border: `1px solid ${colors.borderSoft}`,
        borderRadius: radius.lg,
        padding: spacing.lg,
        background: colors.surfaceAlt,
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.04)",
        alignSelf: "start",
        position: "sticky",
        top: "24px",
      }}
    >
      {filtersContent}
    </aside>
  );
}
