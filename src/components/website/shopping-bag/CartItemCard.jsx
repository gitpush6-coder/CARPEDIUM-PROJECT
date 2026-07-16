"use client";

import Image from "next/image";
import Link from "next/link";
import { HiOutlineHeart, HiOutlineTrash } from "react-icons/hi2";

const parsePrice = (value) => {
  const amount = Number(String(value || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
};

const formatMoney = (amount, samplePrice) => {
  const sample = String(samplePrice || "");
  const prefix = sample.match(/^[^\d]+/)?.[0] || "Rs. ";
  return `${prefix}${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

export default function CartItemCard({ item, onUpdateQuantity, onRemove, onMoveToWishlist, isUpdating, updatingItemKey }) {
  const quantity = Number(item.quantity || 1);
  const unitPrice = parsePrice(item.price);
  const itemTotal = unitPrice * quantity;
  const itemKey = `${item.id}-${item.size || "default"}-${item.color || "default"}`;
  const isActive = updatingItemKey === itemKey;

  return (
    <article
      style={{
        display: "grid",
        gridTemplateColumns: "112px minmax(0, 1fr)",
        gap: "18px",
        padding: "20px",
        background: "#ffffff",
        border: "1px solid #e5e5dc",
        borderRadius: "4px",
        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.03)",
      }}
    >
      <Link href={`/products/${item.id}`} style={{ display: "block", overflow: "hidden", borderRadius: "4px", background: "#f2f2eb", minHeight: "140px" }}>
        {item.image ? (
          <Image src={item.image} alt={item.name} width={112} height={140} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#777777", fontSize: "13px", fontFamily: "Times New Roman, serif" }}>
            Product image
          </div>
        )}
      </Link>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "flex-start" }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: "0 0 4px", fontSize: "11px", letterSpacing: "0.8px", textTransform: "uppercase", color: "#777777" }}>
              {item.brand || "CarpeDiem"}
            </p>
            <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#111111", fontFamily: "Times New Roman, serif", lineHeight: 1.2 }}>
              {item.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item)}
            disabled={isUpdating}
            style={{ border: "none", background: "transparent", color: "#666666", cursor: isUpdating ? "default" : "pointer", display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", fontFamily: "Times New Roman, serif", padding: 0, flexShrink: 0 }}
          >
            <HiOutlineTrash size={15} />
            Remove
          </button>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", fontSize: "13px", color: "#666666", fontFamily: "Times New Roman, serif" }}>
          <span>Size: {item.size || "One size"}</span>
          <span>Color: {item.color || "Default"}</span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#111111", fontFamily: "Times New Roman, serif" }}>
            {formatMoney(unitPrice, item.price)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item, Math.max(1, quantity - 1))}
              disabled={isUpdating || quantity <= 1}
              style={{ width: "32px", height: "32px", border: "1px solid #d5d5cc", background: "#ffffff", borderRadius: "4px", cursor: isUpdating ? "default" : "pointer", opacity: quantity <= 1 ? 0.55 : 1 }}
            >
              −
            </button>
            <span style={{ minWidth: "24px", textAlign: "center", fontSize: "14px", fontWeight: 700, color: "#111111" }}>
              {isActive ? "..." : quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item, quantity + 1)}
              disabled={isUpdating}
              style={{ width: "32px", height: "32px", border: "1px solid #d5d5cc", background: "#ffffff", borderRadius: "4px", cursor: isUpdating ? "default" : "pointer" }}
            >
              +
            </button>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", alignItems: "center", gap: "10px" }}>
          <button
            type="button"
            onClick={() => onMoveToWishlist(item)}
            disabled={isUpdating}
            style={{ border: "none", background: "transparent", color: "#111111", cursor: isUpdating ? "default" : "pointer", display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", fontFamily: "Times New Roman, serif", padding: 0 }}
          >
            <HiOutlineHeart size={15} />
            Save for later
          </button>
          <div style={{ fontSize: "15px", fontWeight: 700, color: "#111111", fontFamily: "Times New Roman, serif" }}>
            {formatMoney(itemTotal, item.price)}
          </div>
        </div>
      </div>
    </article>
  );
}
