"use client";

import { useEffect, useMemo, useState, memo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { HiOutlineHeart, HiHeart, HiOutlineChevronDown } from "react-icons/hi2";
import AuthPopup from "@/components/shared/AuthPopup";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { useViewportFlags } from "@/lib/useViewportFlags";

const formatProductPrice = (product) => {
  const price =
    product?.salePrice !== undefined && product?.salePrice !== null && product?.salePrice !== ""
      ? product.salePrice
      : product?.price;
  if (price === undefined || price === null || price === "") return "";
  return /^(Rs\.|₹|\$|€|£|¥)/.test(String(price)) ? String(price) : `Rs. ${price}`;
};

const getProductTitle = (product) => product?.name || product?.title || "Untitled product";

const getProductImages = (product) => {
  const images = [product?.thumbnail, product?.image, ...(product?.galleryImages || []), ...(product?.images || [])].filter(Boolean);
  return [...new Set(images)];
};

const getProductColors = (product) =>
  (product?.colors || [])
    .map((color) => {
      if (typeof color === "string") {
        return { name: color, code: "", images: [] };
      }

      return {
        name: color.colorName || color.name || "",
        code: color.colorCode || color.code || "",
        images: Array.isArray(color.images) ? color.images.filter(Boolean) : [],
      };
    })
    .filter((color) => color.name || color.code);

const getProductSizes = (product) => {
  if (Array.isArray(product?.sizes) && product.sizes.length > 0) return product.sizes;
  if (typeof product?.sizes === "string" && product.sizes.trim()) {
    return product.sizes.split(",").map((size) => size.trim()).filter(Boolean);
  }
  if (typeof product?.size === "string" && product.size.trim()) return [product.size.trim()];
  return ["S", "M", "L", "XL", "XXL"];
};

function ProductDetails({ product }) {
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isMax768, isMax480 } = useViewportFlags();
  const productTitle = getProductTitle(product);
  const productImages = useMemo(() => getProductImages(product), [product]);
  const productColors = useMemo(() => getProductColors(product), [product]);
  const sizes = useMemo(() => getProductSizes(product), [product]);
  const [selectedSize, setSelectedSize] = useState(() => getProductSizes(product)[0] || null);
  const [selectedColorName, setSelectedColorName] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const selectedColorData = productColors.find((color) => color.name === selectedColorName) || productColors[0] || null;
  const selectedColorImages = selectedColorData?.images?.length ? selectedColorData.images : productImages;
  const visibleImages = selectedColorImages.filter(Boolean);
  const selectedColor = selectedColorData?.name || "";
  const isWishlisted = isInWishlist(product?.id);
  const resolvedSelectedImageIndex = visibleImages.length > 0 && selectedImageIndex >= visibleImages.length ? 0 : selectedImageIndex;

  const tabs = [
    { key: "description", label: "Description" },
    { key: "specifications", label: "Specifications" },
    { key: "shipping", label: "Shipping & Returns" },
  ];

  const tabContent = {
    description: product?.description || "Crafted with understated confidence, this piece combines premium texture, refined tailoring, and a silhouette designed for all-day wear.",
    specifications: [
      `Material: ${product?.composition || "100% cotton"}`,
      `Fit: ${product?.sizeFit || "Classic regular fit"}`,
      `Colour: ${selectedColor || product?.color || "Default"}`,
      `SKU: ${product?.sku || product?.id || "N/A"}`,
    ],
    shipping: [
      "Free standard shipping on orders over Rs. 2,000.",
      "Easy 28-day returns and exchanges on unused items.",
      "Express delivery available for select locations.",
    ],
  };

  const handleAddToBag = () => {
    addToCart(product, 1, selectedSize || sizes[0] || "", selectedColor || "");
    router.push("/shopping-bag");
  };

  const toggleFavorite = () => {
    if (!user) {
      setIsAuthPopupOpen(true);
      return;
    }
    toggleWishlist(product);
  };

  const handleAuthSuccess = () => {
    toggleWishlist(product);
  };

  if (!product) {
    return <div style={{ padding: "32px", fontFamily: "Times New Roman, serif" }}>Product not found.</div>;
  }

  return (
    <div style={{ width: "100%", background: "#f5f5f0", padding: "48px 0 80px" }}>
      <div style={{ width: "100%", maxWidth: "1280px", margin: "0 auto", padding: `0 ${isMax768 ? "18px" : "24px"}` }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMax768 ? "1fr" : "minmax(0, 1.05fr) minmax(320px, 0.95fr)",
            gap: isMax768 ? "24px" : "40px",
            alignItems: "start",
          }}
        >
          <section>
            <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "90px minmax(0, 1fr)", gap: "14px", alignItems: "start" }}>
              <div style={{ display: isMax768 ? "flex" : "flex", flexDirection: isMax768 ? "row" : "column", gap: "10px", overflowX: isMax768 ? "auto" : "visible", paddingBottom: isMax768 ? "4px" : 0 }}>
                {visibleImages.map((image, index) => {
                  const isActive = index === selectedImageIndex;
                  return (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImageIndex(index)}
                      style={{
                        border: isActive ? "1px solid #111" : "1px solid #d8d8d0",
                        background: isActive ? "#ffffff" : "#f2f2eb",
                        borderRadius: "4px",
                        padding: 0,
                        cursor: "pointer",
                        minWidth: isMax768 ? "72px" : "72px",
                        height: isMax768 ? "72px" : "72px",
                        overflow: "hidden",
                        position: "relative",
                        flexShrink: 0,
                      }}
                    >
                      <Image src={image} alt={`${productTitle} ${index + 1}`} fill sizes="72px" style={{ objectFit: "cover" }} />
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  border: "1px solid #111111",
                  borderRadius: "4px",
                  background: "#ffffff",
                  overflow: "hidden",
                  minHeight: isMax480 ? "360px" : isMax768 ? "480px" : "640px",
                  position: "relative",
                  boxShadow: "0 16px 40px rgba(0, 0, 0, 0.08)",
                }}
              >
                {visibleImages[resolvedSelectedImageIndex] ? (
                  <Image src={visibleImages[resolvedSelectedImageIndex]} alt={productTitle} fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: "cover" }} />
                ) : (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Times New Roman, serif", color: "#666" }}>
                    Image coming soon
                  </div>
                )}
              </div>
            </div>
          </section>

          <aside
            style={{
              border: "1px solid #111111",
              borderRadius: "4px",
              background: "#ffffff",
              padding: isMax768 ? "24px 20px" : "32px 28px",
              boxShadow: "0 14px 36px rgba(0, 0, 0, 0.05)",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <div>
              <p style={{ margin: "0 0 6px", fontSize: "11px", letterSpacing: "1px", textTransform: "uppercase", color: "#777777", fontFamily: "Times New Roman, serif" }}>
                CarpeDiem
              </p>
              <h1 style={{ margin: 0, fontSize: isMax768 ? "24px" : "30px", lineHeight: 1.1, fontWeight: 700, color: "#111111", fontFamily: "Times New Roman, serif" }}>
                {productTitle}
              </h1>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "20px", fontWeight: 700, color: "#111111", fontFamily: "Times New Roman, serif" }}>
                {formatProductPrice(product)}
              </span>
              {product?.rating ? (
                <span style={{ fontSize: "13px", color: "#666666", letterSpacing: "0.4px" }}>
                  ★ {product.rating}
                </span>
              ) : null}
            </div>

            <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.8, color: "#333333", fontFamily: "Times New Roman, serif" }}>
              {product.description || "Crafted with understated confidence, this piece combines premium texture, refined tailoring, and a silhouette designed for all-day wear."}
            </p>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", fontSize: "13px", color: "#666666", fontFamily: "Times New Roman, serif" }}>
              <span>{selectedColor || product?.color || "Classic Black"}</span>
              <a href="/size-guide" style={{ color: "#111111", textDecoration: "none", fontWeight: 600 }}>
                Size guide
              </a>
            </div>

            {productColors.length > 0 && (
              <div>
                <p style={{ margin: "0 0 8px", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#777777" }}>Colour</p>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {productColors.map((color, index) => {
                    const isActive = selectedColor === color.name;
                    return (
                      <button
                        key={`${color.name}-${color.code}-${index}`}
                        type="button"
                        onClick={() => setSelectedColorName(color.name)}
                        title={color.name}
                        style={{
                          width: "28px",
                          height: "28px",
                          borderRadius: "4px",
                          border: isActive ? "2px solid #111111" : "1px solid #cfcfc2",
                          backgroundColor: color.code || "#cccccc",
                          cursor: "pointer",
                          padding: 0,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {sizes.length > 0 && (
              <div>
                <p style={{ margin: "0 0 8px", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#777777" }}>Size</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {sizes.map((size) => {
                    const isActive = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        style={{
                          border: isActive ? "1px solid #111111" : "1px solid #d4d4cc",
                          backgroundColor: isActive ? "#111111" : "#ffffff",
                          color: isActive ? "#ffffff" : "#111111",
                          borderRadius: "4px",
                          padding: "9px 14px",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontWeight: 600,
                          fontFamily: "Times New Roman, serif",
                        }}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={handleAddToBag}
                style={{
                  flex: "1 1 180px",
                  minHeight: "46px",
                  borderRadius: "4px",
                  border: "none",
                  backgroundColor: "#111111",
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={toggleFavorite}
                style={{
                  width: "46px",
                  minHeight: "46px",
                  borderRadius: "4px",
                  border: "1px solid #d4d4cc",
                  backgroundColor: "#ffffff",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isWishlisted ? <HiHeart size={18} color="#111111" /> : <HiOutlineHeart size={18} color="#111111" />}
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              style={{
                width: "100%",
                minHeight: "46px",
                borderRadius: "4px",
                border: "1px solid #111111",
                backgroundColor: "#ffffff",
                color: "#111111",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "Times New Roman, serif",
              }}
            >
              Buy Now
            </button>

            <div style={{ borderTop: "1px solid #e5e5dc", paddingTop: "10px", fontSize: "13px", lineHeight: 1.7, color: "#666666", fontFamily: "Times New Roman, serif" }}>
              <div>Free shipping on orders above Rs. 2,000.</div>
              <div>Easy 28-day returns and exchanges.</div>
            </div>
          </aside>
        </div>

        <section style={{ marginTop: "44px", borderTop: "1px solid #111111", paddingTop: "18px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", borderBottom: "1px solid #e5e5dc", paddingBottom: "12px" }}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    border: "none",
                    background: "transparent",
                    padding: 0,
                    cursor: "pointer",
                    color: isActive ? "#111111" : "#777777",
                    fontSize: "13px",
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                    fontWeight: isActive ? 700 : 600,
                    fontFamily: "Times New Roman, serif",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ paddingTop: "20px" }}>
            {activeTab === "description" && (
              <div style={{ fontSize: "15px", lineHeight: 1.8, color: "#333333", fontFamily: "Times New Roman, serif" }}>
                {tabContent.description}
              </div>
            )}
            {activeTab === "specifications" && (
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "15px", lineHeight: 1.8, color: "#333333", fontFamily: "Times New Roman, serif" }}>
                {tabContent.specifications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {activeTab === "shipping" && (
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "15px", lineHeight: 1.8, color: "#333333", fontFamily: "Times New Roman, serif" }}>
                {tabContent.shipping.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <AuthPopup isOpen={isAuthPopupOpen} onClose={() => setIsAuthPopupOpen(false)} onAuthenticated={handleAuthSuccess} />
    </div>
  );
}

export default memo(ProductDetails);
