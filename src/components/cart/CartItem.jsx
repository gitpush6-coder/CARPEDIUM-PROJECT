"use client";

import { useState } from "react";
import Image from "next/image";
import { Trash2, Plus, Minus } from "lucide-react";
import { COLORS } from "@/constants/colors";
import { formatPrice } from "@/utils/formatPrice";

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const [quantity, setQuantity] = useState(item.quantity);

  const handleIncrement = () => {
    const newQuantity = quantity + 1;
    if (newQuantity <= item.stock) {
      setQuantity(newQuantity);
      onUpdateQuantity(item.id, item.size, item.color, newQuantity);
    }
  };

  const handleDecrement = () => {
    const newQuantity = quantity - 1;
    if (newQuantity >= 1) {
      setQuantity(newQuantity);
      onUpdateQuantity(item.id, item.size, item.color, newQuantity);
    }
  };

  const handleRemove = () => {
    onRemove(item.id, item.size, item.color);
  };

  return (
    <div
      style={{
        display: "flex",
        gap: "16px",
        padding: "16px",
        borderBottom: `1px solid ${COLORS.border}`,
        backgroundColor: COLORS.background.primary,
      }}
    >
      <div
        style={{
          width: "80px",
          height: "100px",
          position: "relative",
          borderRadius: "4px",
          overflow: "hidden",
          backgroundColor: COLORS.background.secondary,
        }}
      >
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            style={{ objectFit: "cover" }}
            sizes="80px"
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: COLORS.text.secondary,
              fontSize: "12px",
            }}
          >
            No Image
          </div>
        )}
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
        <div>
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "500",
              color: COLORS.text.primary,
              margin: 0,
              marginBottom: "4px",
            }}
          >
            {item.name}
          </h3>
          <div style={{ fontSize: "12px", color: COLORS.text.secondary }}>
            {item.size && <span>Size: {item.size}</span>}
            {item.size && item.color && <span> • </span>}
            {item.color && <span>Color: {item.color}</span>}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: "16px", fontWeight: "600", color: COLORS.text.primary }}>
            {formatPrice(item.price)}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "4px 8px",
                border: `1px solid ${COLORS.border}`,
                borderRadius: "4px",
              }}
            >
              <button
                onClick={handleDecrement}
                disabled={quantity <= 1}
                style={{
                  border: "none",
                  background: "none",
                  cursor: quantity <= 1 ? "not-allowed" : "pointer",
                  padding: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Minus size={16} color={quantity <= 1 ? COLORS.text.light : COLORS.text.primary} />
              </button>
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: "500",
                  color: COLORS.text.primary,
                  minWidth: "24px",
                  textAlign: "center",
                }}
              >
                {quantity}
              </span>
              <button
                onClick={handleIncrement}
                disabled={quantity >= item.stock}
                style={{
                  border: "none",
                  background: "none",
                  cursor: quantity >= item.stock ? "not-allowed" : "pointer",
                  padding: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Plus size={16} color={quantity >= item.stock ? COLORS.text.light : COLORS.text.primary} />
              </button>
            </div>

            <button
              onClick={handleRemove}
              style={{
                border: "none",
                background: "none",
                cursor: "pointer",
                padding: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: COLORS.error,
              }}
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
