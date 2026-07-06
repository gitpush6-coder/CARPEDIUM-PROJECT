"use client";

import { useState } from "react";
import { COLORS } from "@/constants/colors";
import { formatPrice } from "@/utils/formatPrice";
import Button from "@/components/common/Button";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

const ProductInfo = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      return;
    }
    addToCart(product, quantity, selectedSize, selectedColor);
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <h1
          style={{
            fontSize: "32px",
            fontWeight: "700",
            color: COLORS.text.primary,
            margin: "0 0 8px 0",
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
        >
          {product.name}
        </h1>
        <p
          style={{
            fontSize: "16px",
            color: COLORS.text.secondary,
            margin: 0,
          }}
        >
          {product.description}
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div
          style={{
            fontSize: "28px",
            fontWeight: "700",
            color: COLORS.text.primary,
          }}
        >
          {formatPrice(product.price)}
        </div>
        {product.comparePrice && (
          <div
            style={{
              fontSize: "18px",
              color: COLORS.text.secondary,
              textDecoration: "line-through",
            }}
          >
            {formatPrice(product.comparePrice)}
          </div>
        )}
      </div>

      {product.sizes && product.sizes.length > 0 && (
        <div>
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "500",
              color: COLORS.text.primary,
              margin: "0 0 12px 0",
            }}
          >
            Size
          </h3>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {product.sizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                style={{
                  padding: "8px 16px",
                  border: `1px solid ${selectedSize === size ? COLORS.primary : COLORS.border}`,
                  backgroundColor: selectedSize === size ? COLORS.primary : COLORS.background.primary,
                  color: selectedSize === size ? COLORS.secondary : COLORS.text.primary,
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {product.colors && product.colors.length > 0 && (
        <div>
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "500",
              color: COLORS.text.primary,
              margin: "0 0 12px 0",
            }}
          >
            Color
          </h3>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {product.colors.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                style={{
                  padding: "8px 16px",
                  border: `1px solid ${selectedColor === color ? COLORS.primary : COLORS.border}`,
                  backgroundColor: selectedColor === color ? COLORS.primary : COLORS.background.primary,
                  color: selectedColor === color ? COLORS.secondary : COLORS.text.primary,
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3
          style={{
            fontSize: "14px",
            fontWeight: "500",
            color: COLORS.text.primary,
            margin: "0 0 12px 0",
          }}
        >
          Quantity
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            style={{
              padding: "8px 16px",
              border: `1px solid ${COLORS.border}`,
              backgroundColor: COLORS.background.primary,
              color: COLORS.text.primary,
              borderRadius: "4px",
              cursor: quantity <= 1 ? "not-allowed" : "pointer",
              fontSize: "16px",
            }}
          >
            -
          </button>
          <span
            style={{
              fontSize: "16px",
              fontWeight: "500",
              color: COLORS.text.primary,
              minWidth: "40px",
              textAlign: "center",
            }}
          >
            {quantity}
          </span>
          <button
            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
            disabled={quantity >= product.stock}
            style={{
              padding: "8px 16px",
              border: `1px solid ${COLORS.border}`,
              backgroundColor: COLORS.background.primary,
              color: COLORS.text.primary,
              borderRadius: "4px",
              cursor: quantity >= product.stock ? "not-allowed" : "pointer",
              fontSize: "16px",
            }}
          >
            +
          </button>
        </div>
        <div style={{ fontSize: "12px", color: COLORS.text.secondary, marginTop: "4px" }}>
          {product.stock} in stock
        </div>
      </div>

      <div style={{ display: "flex", gap: "12px" }}>
        <Button
          onClick={handleAddToCart}
          disabled={!selectedSize || !selectedColor || product.stock === 0}
          fullWidth
          style={{ flex: 2 }}
        >
          Add to Cart
        </Button>
        <Button
          onClick={handleWishlistToggle}
          variant="outline"
          style={{ flex: 1 }}
        >
          {isInWishlist(product.id) ? "♥" : "♡"}
        </Button>
      </div>
    </div>
  );
};

export default ProductInfo;
