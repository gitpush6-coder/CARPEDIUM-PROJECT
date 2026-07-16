"use client";

import { memo } from "react";
import { COLORS } from "@/constants/colors";
import { formatPrice } from "@/utils/formatPrice";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";

const ProductCard = ({ product, onWishlistToggle, isWishlisted = false }) => {
  return (
    <Link
      href={`/product-details?id=${product.id}`}
      style={{ textDecoration: "none" }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div
          style={{
            position: "relative",
            aspectRatio: "3/4",
            borderRadius: "8px",
            overflow: "hidden",
            backgroundColor: COLORS.background.secondary,
          }}
        >
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              style={{ objectFit: "cover" }}
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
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
                fontSize: "14px",
              }}
            >
              No Image
            </div>
          )}
          
          <button
            onClick={(e) => {
              e.preventDefault();
              onWishlistToggle?.(product);
            }}
            style={{
              position: "absolute",
              top: "12px",
              right: "12px",
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              border: "none",
              backgroundColor: COLORS.secondary,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: 0,
              transition: "opacity 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "0";
            }}
          >
            <Heart
              size={18}
              color={COLORS.primary}
              fill={isWishlisted ? COLORS.primary : "none"}
            />
          </button>
        </div>
        
        <div>
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "500",
              color: COLORS.text.primary,
              margin: "0 0 8px 0",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {product.name}
          </h3>
          <div
            style={{
              fontSize: "16px",
              fontWeight: "600",
              color: COLORS.text.primary,
            }}
          >
            {formatPrice(product.price)}
          </div>
          {product.comparePrice && (
            <div
              style={{
                fontSize: "14px",
                color: COLORS.text.secondary,
                textDecoration: "line-through",
              }}
            >
              {formatPrice(product.comparePrice)}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default memo(ProductCard);
