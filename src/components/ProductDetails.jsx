"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { HiOutlineHeart, HiHeart, HiOutlineChevronDown } from "react-icons/hi2";
import AuthPopup from "@/components/AuthPopup";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";

const formatProductPrice = (product) => {
  const price =
    product?.salePrice !== undefined && product?.salePrice !== null && product?.salePrice !== ""
      ? product.salePrice
      : product?.price;
  if (price === undefined || price === null || price === "") return "";
  return /^(Rs\.|₹|\$|€|£|¥)/.test(String(price)) ? String(price) : `Rs. ${price}`;
};

const getProductTitle = (product) =>
  product?.name || product?.title || "Untitled product";

const getProductImages = (product) => {
  const images = [
    product?.thumbnail,
    product?.image,
    ...(product?.galleryImages || []),
    ...(product?.images || []),
  ].filter(Boolean);

  return [...new Set(images)];
};

const getProductColors = (product) =>
  (product?.colors || [])
    .map((color) => {
      if (typeof color === "string") {
        return {
          name: color,
          code: "",
        };
      }

      return {
        name: color.colorName || color.name || "",
        code: color.colorCode || color.code || "",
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

const detailPanelTextStyle = {
  maxWidth: "100%",
  minWidth: 0,
  overflowWrap: "anywhere",
  wordBreak: "break-word",
};

export default function ProductDetails({ product }) {
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const productTitle = getProductTitle(product);
  const productImages = useMemo(() => getProductImages(product), [product]);
  const productColors = useMemo(() => getProductColors(product), [product]);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColorName, setSelectedColorName] = useState("");
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    editorsNotes: false,
    sizeFit: false,
    detailsCare: false,
    delivery: false,
  });

  const sizes = getProductSizes(product);
  const visibleImages = productImages.length > 0 ? productImages.slice(0, 4) : [];
  const selectedColor =
    productColors.find((color) => color.name === selectedColorName)?.name ||
    productColors[0]?.name ||
    "";
  const isWishlisted = isInWishlist(product?.id);

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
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

  const handleAuthSuccess = (firebaseUser) => {
    toggleWishlist(product);
  };

  if (!product) {
    return <div style={{ padding: "32px" }}>Product not found.</div>;
  }

  return (
    <div style={{ width: "100%", height: "80%", backgroundColor: "#f9f9f9", minHeight: "100vh" }}>
      <div style={{ margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "flex-start", width: "100%" }}>
          <div style={{ flex: "0 0 66.666%", maxWidth: "66.666%", minWidth: 0 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
              }}
            >
              {(visibleImages.length ? visibleImages : [null, null]).map((image, idx) => (
                <div
                  key={image || idx}
                  style={{
                    backgroundColor: "#e8e8e8",
                    overflow: "hidden",
                    cursor: image ? "pointer" : "default",
                    aspectRatio: "1",
                  }}
                >
                  {image ? (
                    <img
                      src={image}
                      alt={`${productTitle} view ${idx + 1}`}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#999999",
                        fontSize: "13px",
                      }}
                    >
                      Image coming soon
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              flex: "0 0 33.333%",
              maxWidth: "33.333%",
              minWidth: 0,
              boxSizing: "border-box",
              padding: "40px 40px",
              ...detailPanelTextStyle,
            }}
          >
            <div style={{ marginBottom: "12px" }}>
              <h2 style={{ fontSize: "26px", fontWeight: "500", color: "#333", margin: 0, ...detailPanelTextStyle }}>
                {product.brand || "Carpe Diem"}
              </h2>
            </div>

            <div style={{ marginBottom: "12px" }}>
              <p style={{ fontSize: "14px", color: "#333", margin: "0 0 8px 0", lineHeight: "1.4", ...detailPanelTextStyle }}>
                {productTitle}
              </p>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <p style={{ fontSize: "12px", color: "#666", margin: "0 0 4px 0", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                EXCLUSIVE
              </p>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap", minWidth: 0 }}>
                <span style={{ fontSize: "16px", fontWeight: "600", color: "#333", ...detailPanelTextStyle }}>
                  {formatProductPrice(product)}
                </span>
                {product.appraisal && (
                  <span style={{ fontSize: "12px", color: "#999", ...detailPanelTextStyle }}>
                    / Approx. {product.appraisal}
                  </span>
                )}
              </div>
            </div>

            <div style={{ marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", minWidth: 0 }}>
              <div style={{ fontSize: "13px", color: "#333", ...detailPanelTextStyle }}>
                <span style={{ fontWeight: "500" }}>Colour: </span>
                <span style={{ color: "#999" }}>{selectedColor || "Default"}</span>
              </div>
              <a href="/size-guide" style={{ flexShrink: 0, fontSize: "12px", color: "#0066cc", textDecoration: "none", cursor: "pointer" }}>
                View size guide
              </a>
            </div>

            {productColors.length > 0 && (
              <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                {productColors.map((color, index) => (
                  <button
                    key={`${color.name}-${color.code}-${index}`}
                    type="button"
                    onClick={() => setSelectedColorName(color.name)}
                    title={color.name}
                    style={{
                      width: "22px",
                      height: "22px",
                      backgroundColor: color.code || "#cccccc",
                      border: selectedColor === color.name ? "2px solid #333" : "1px solid #999",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  />
                ))}
              </div>
            )}

            <div style={{ marginBottom: "16px" }}>
              <p style={{ fontSize: "13px", fontWeight: "600", color: "#333", margin: "0 0 8px 0" }}>Size</p>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    style={{
                      padding: "8px 14px",
                      border: selectedSize === size ? "1px solid #333" : "1px solid #ccc",
                      backgroundColor: selectedSize === size ? "#333" : "#fff",
                      color: selectedSize === size ? "#fff" : "#333",
                      fontSize: "13px",
                      cursor: "pointer",
                      fontWeight: selectedSize === size ? "600" : "400",
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleAddToBag}
              style={{
                width: "100%",
                padding: "12px 0",
                backgroundColor: "#000",
                color: "#fff",
                border: "none",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
                marginBottom: "8px",
              }}
            >
              Add to Bag
            </button>

            <button
              onClick={toggleFavorite}
              style={{
                width: "100%",
                padding: "12px 0",
                backgroundColor: "#fff",
                color: "#333",
                border: "1px solid #ddd",
                fontSize: "13px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              {isWishlisted ? <HiHeart size={18} /> : <HiOutlineHeart size={18} />}
              Add to Wish List
            </button>

            <div style={{ borderTop: "1px solid #ddd", margin: "20px 0" }} />

            <button
              onClick={() => toggleSection("editorsNotes")}
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 0",
                border: "none",
                background: "none",
                fontSize: "13px",
                fontWeight: "600",
                color: "#333",
                cursor: "pointer",
              }}
            >
              Editor&apos;s Notes
              <HiOutlineChevronDown
                style={{
                  transform: expandedSections.editorsNotes ? "rotate(180deg)" : "none",
                  transition: "transform 0.2s",
                }}
              />
            </button>
            {expandedSections.editorsNotes && (
              <div style={{ fontSize: "13px", color: "#666", marginBottom: "12px", lineHeight: "1.6", ...detailPanelTextStyle }}>
                {product.description || "Crafted from premium materials with attention to detail."}
              </div>
            )}

            {expandedSections.editorsNotes && visibleImages[0] && (
              <div style={{ marginBottom: "16px" }}>
                <p style={{ fontSize: "13px", fontWeight: "600", color: "#333", marginBottom: "8px" }}>
                  SHOWN HERE WITH
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                  <div
                    style={{
                      width: "64px",
                      height: "64px",
                      flexShrink: 0,
                      backgroundColor: "#e8e8e8",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={visibleImages[0]}
                      alt={productTitle}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                  <div style={{ fontSize: "12px", color: "#999", ...detailPanelTextStyle }}>
                    <div style={{ marginBottom: "4px", ...detailPanelTextStyle }}>{product.brand || "Carpe Diem"}</div>
                    <div style={detailPanelTextStyle}>{productTitle}</div>
                    <div style={{ color: "#ccc" }}>ITEM UNAVAILABLE</div>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => toggleSection("sizeFit")}
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 0",
                borderTop: "1px solid #ddd",
                border: "none",
                background: "none",
                fontSize: "13px",
                fontWeight: "600",
                color: "#333",
                cursor: "pointer",
              }}
            >
              Size & Fit
              <HiOutlineChevronDown
                style={{
                  transform: expandedSections.sizeFit ? "rotate(180deg)" : "none",
                  transition: "transform 0.2s",
                }}
              />
            </button>
            {expandedSections.sizeFit && (
              <div style={{ fontSize: "13px", color: "#666", marginBottom: "12px", marginTop: "8px", ...detailPanelTextStyle }}>
                {product.sizeFit || "Model is 6'1\" and wearing size M."}
              </div>
            )}

            <button
              onClick={() => toggleSection("detailsCare")}
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 0",
                borderTop: "1px solid #ddd",
                border: "none",
                background: "none",
                fontSize: "13px",
                fontWeight: "600",
                color: "#333",
                cursor: "pointer",
              }}
            >
              Details & Care
              <HiOutlineChevronDown
                style={{
                  transform: expandedSections.detailsCare ? "rotate(180deg)" : "none",
                  transition: "transform 0.2s",
                }}
              />
            </button>
            {expandedSections.detailsCare && (
              <div style={{ fontSize: "13px", color: "#666", marginBottom: "12px", marginTop: "8px", ...detailPanelTextStyle }}>
                Composition: {product.composition || "100% cotton"}
              </div>
            )}

            <button
              onClick={() => toggleSection("delivery")}
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 0",
                borderTop: "1px solid #ddd",
                border: "none",
                background: "none",
                fontSize: "13px",
                fontWeight: "600",
                color: "#333",
                cursor: "pointer",
              }}
            >
              Delivery and Returns
              <HiOutlineChevronDown
                style={{
                  transform: expandedSections.delivery ? "rotate(180deg)" : "none",
                  transition: "transform 0.2s",
                }}
              />
            </button>
            {expandedSections.delivery && (
              <div style={{ fontSize: "13px", color: "#666", marginBottom: "12px", marginTop: "8px", ...detailPanelTextStyle }}>
                Free standard shipping. 28-day returns.
              </div>
            )}

            <div style={{ borderTop: "1px solid #ddd", paddingTop: "12px", marginTop: "12px", minWidth: 0 }}>
              <p style={{ fontSize: "12px", color: "#999", margin: "0", ...detailPanelTextStyle }}>
                Product Code: {product.productCode || product.id} • SKU: {product.sku || product.id} •
              </p>
            </div>

            <div style={{ marginTop: "16px" }}>
              <p style={{ fontSize: "12px", color: "#999", margin: "0 0 8px 0" }}>VIEW MORE</p>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", minWidth: 0 }}>
                <a href="#" style={{ fontSize: "12px", color: "#0066cc", textDecoration: "none", ...detailPanelTextStyle }}>
                  {product.brand || "Carpe Diem"}
                </a>
                <a href="#" style={{ fontSize: "12px", color: "#0066cc", textDecoration: "none", ...detailPanelTextStyle }}>
                  {product.category || "Products"}
                </a>
                <a href="#" style={{ fontSize: "12px", color: "#0066cc", textDecoration: "none", ...detailPanelTextStyle }}>
                  {product.categorySlug || "Collection"}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <AuthPopup
        isOpen={isAuthPopupOpen}
        onClose={() => setIsAuthPopupOpen(false)}
        onAuthenticated={handleAuthSuccess}
      />
    </div>
  );
}
