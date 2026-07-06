"use client";

import { useState } from "react";
import { COLORS } from "@/constants/colors";
import Image from "next/image";

const ProductImages = ({ images = [] }) => {
  const [selectedImage, setSelectedImage] = useState(0);

  if (images.length === 0) {
    return (
      <div
        style={{
          aspectRatio: "1",
          backgroundColor: COLORS.background.secondary,
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: COLORS.text.secondary,
        }}
      >
        No images available
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div
        style={{
          position: "relative",
          aspectRatio: "1",
          borderRadius: "8px",
          overflow: "hidden",
          backgroundColor: COLORS.background.secondary,
        }}
      >
        <Image
          src={images[selectedImage]}
          alt={`Product image ${selectedImage + 1}`}
          fill
          style={{ objectFit: "cover" }}
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />
      </div>

      {images.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: "8px",
            overflowX: "auto",
          }}
        >
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(index)}
              style={{
                position: "relative",
                width: "80px",
                height: "80px",
                border: "none",
                borderRadius: "4px",
                overflow: "hidden",
                cursor: "pointer",
                opacity: selectedImage === index ? 1 : 0.6,
                border: selectedImage === index ? `2px solid ${COLORS.primary}` : "2px solid transparent",
                padding: 0,
              }}
            >
              <Image
                src={image}
                alt={`Thumbnail ${index + 1}`}
                fill
                style={{ objectFit: "cover" }}
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductImages;
