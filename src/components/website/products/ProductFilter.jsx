"use client";

import { COLORS } from "@/constants/colors";
import Button from "@/components/shared/Button";

const ProductFilter = ({
  categories = [],
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortChange,
}) => {
  return (
    <div
      style={{
        padding: "24px",
        backgroundColor: COLORS.background.primary,
        border: `1px solid ${COLORS.border}`,
        borderRadius: "8px",
      }}
    >
      <h3
        style={{
          fontSize: "18px",
          fontWeight: "600",
          color: COLORS.text.primary,
          margin: "0 0 16px 0",
        }}
      >
        Filters
      </h3>

      <div style={{ marginBottom: "24px" }}>
        <h4
          style={{
            fontSize: "14px",
            fontWeight: "500",
            color: COLORS.text.primary,
            margin: "0 0 12px 0",
          }}
        >
          Category
        </h4>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <button
            onClick={() => onCategoryChange?.(null)}
            style={{
              border: "none",
              background: "none",
              cursor: "pointer",
              padding: "8px 0",
              textAlign: "left",
              fontSize: "14px",
              color: !selectedCategory ? COLORS.primary : COLORS.text.secondary,
              fontWeight: !selectedCategory ? "600" : "400",
            }}
          >
            All Categories
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onCategoryChange?.(category.id)}
              style={{
                border: "none",
                background: "none",
                cursor: "pointer",
                padding: "8px 0",
                textAlign: "left",
                fontSize: "14px",
                color: selectedCategory === category.id ? COLORS.primary : COLORS.text.secondary,
                fontWeight: selectedCategory === category.id ? "600" : "400",
              }}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: "24px" }}>
        <h4
          style={{
            fontSize: "14px",
            fontWeight: "500",
            color: COLORS.text.primary,
            margin: "0 0 12px 0",
          }}
        >
          Price Range
        </h4>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <input
            type="range"
            min="0"
            max="10000"
            value={priceRange?.max || 10000}
            onChange={(e) => onPriceRangeChange?.({ max: Number(e.target.value) })}
            style={{ width: "100%" }}
          />
          <div style={{ fontSize: "14px", color: COLORS.text.secondary }}>
            Up to {priceRange?.max || 10000}
          </div>
        </div>
      </div>

      <div>
        <h4
          style={{
            fontSize: "14px",
            fontWeight: "500",
            color: COLORS.text.primary,
            margin: "0 0 12px 0",
          }}
        >
          Sort By
        </h4>
        <select
          value={sortBy || "newest"}
          onChange={(e) => onSortChange?.(e.target.value)}
          style={{
            width: "100%",
            padding: "8px 12px",
            border: `1px solid ${COLORS.border}`,
            borderRadius: "4px",
            fontSize: "14px",
            color: COLORS.text.primary,
            backgroundColor: COLORS.background.primary,
          }}
        >
          <option value="newest">Newest</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name</option>
        </select>
      </div>

      <Button
        variant="outline"
        size="small"
        fullWidth
        onClick={() => {
          onCategoryChange?.(null);
          onPriceRangeChange?.({ max: 10000 });
          onSortChange?.("newest");
        }}
        style={{ marginTop: "24px" }}
      >
        Clear Filters
      </Button>
    </div>
  );
};

export default ProductFilter;
