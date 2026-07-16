"use client";

import { COLORS } from "@/constants/colors";
import ProductCard from "./ProductCard";

const ProductGrid = ({ products = [], loading = false, onWishlistToggle, wishlist = [] }) => {
  if (loading) {
    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "24px",
        }}
      >
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div
            key={i}
            style={{
              aspectRatio: "3/4",
              backgroundColor: COLORS.background.secondary,
              borderRadius: "8px",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
        ))}
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 0.6; }
            50% { opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div
        style={{
          padding: "64px",
          textAlign: "center",
          color: COLORS.text.secondary,
        }}
      >
        No products found
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: "24px",
      }}
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onWishlistToggle={onWishlistToggle}
          isWishlisted={wishlist.some((w) => w.id === product.id)}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
