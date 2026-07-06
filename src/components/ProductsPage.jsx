"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { HiHeart, HiOutlineHeart, HiOutlineShoppingBag } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AuthPopup from "@/components/AuthPopup";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

const normalize = (value) => String(value || "").trim().toLowerCase();

const formatProductPrice = (product) => {
  const price = product.salePrice || product.price;
  if (price === undefined || price === null || price === "") return "";
  return String(price).startsWith("Rs.") ? String(price) : `Rs. ${price}`;
};

const getProductImage = (product) =>
  product.thumbnail || product.galleryImages?.[0] || "";

const getProductColors = (product) =>
  (product.colors || [])
    .map((color) => {
      if (typeof color === "string") {
        return {
          name: color,
          code: "",
        };
      }

      return {
        name: color.colorName || "",
        code: color.colorCode || "",
      };
    })
    .filter((color) => color.name || color.code);

export default function ProductsGrid({ selectedCategoryValue = "", searchQuery = "" }) {
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [pendingWishlistProduct, setPendingWishlistProduct] = useState(null);
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortMode, setSortMode] = useState("recommended");

  useEffect(() => {
    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setProducts(
          snapshot.docs.map((productDocument) => ({
            id: productDocument.id,
            ...productDocument.data(),
          }))
        );
        setLoading(false);
      },
      (error) => {
        if (process.env.NODE_ENV === "development") {
          console.error("Unable to load products:", error);
        }
        setLoading(false);
      }
    );

    const unsubscribeCategories = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        setCategories(
          snapshot.docs.map((categoryDocument) => ({
            id: categoryDocument.id,
            ...categoryDocument.data(),
          }))
        );
      },
      (error) => {
        if (process.env.NODE_ENV === "development") {
          console.error("Unable to load categories:", error);
        }
      }
    );

    return () => {
      unsubscribeProducts();
      unsubscribeCategories();
    };
  }, []);

  const selectedCategory = useMemo(() => {
    const categoryValue = normalize(selectedCategoryValue);
    if (!categoryValue) return null;

    return categories.find((category) =>
      [category.id, category.slug, category.name]
        .filter(Boolean)
        .map(normalize)
        .includes(categoryValue)
    );
  }, [categories, selectedCategoryValue]);

  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filter by category
    if (selectedCategoryValue) {
      const categoryValues = selectedCategory
        ? [selectedCategory.id, selectedCategory.slug, selectedCategory.name]
        : [selectedCategoryValue];

      const normalizedCategoryValues = categoryValues
        .filter(Boolean)
        .map(normalize);

      filtered = filtered.filter((product) => {
        const productCategoryValues = [
          product.categoryId,
          product.category,
          product.categorySlug,
        ]
          .filter(Boolean)
          .map(normalize);

        return normalizedCategoryValues.some((categoryValue) =>
          productCategoryValues.includes(categoryValue)
        );
      });
    }

    // Filter by search query
    if (searchQuery) {
      const searchTerm = normalize(searchQuery);
      filtered = filtered.filter((product) => {
        const productName = normalize(product.name || product.title || "");
        const productDescription = normalize(product.description || "");
        return productName.includes(searchTerm) || productDescription.includes(searchTerm);
      });
    }

    return filtered;
  }, [products, selectedCategory, selectedCategoryValue, searchQuery]);

  const sortedProducts = useMemo(() => {
    const items = [...filteredProducts];

    if (sortMode === "price-low") {
      return items.sort((a, b) => parseFloat(formatProductPrice(a).replace(/[^0-9.]/g, "")) - parseFloat(formatProductPrice(b).replace(/[^0-9.]/g, "")));
    }

    if (sortMode === "price-high") {
      return items.sort((a, b) => parseFloat(formatProductPrice(b).replace(/[^0-9.]/g, "")) - parseFloat(formatProductPrice(a).replace(/[^0-9.]/g, "")));
    }

    if (sortMode === "newest") {
      return items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    }

    return items;
  }, [filteredProducts, sortMode]);

  const pageTitle = searchQuery 
    ? `Search Results for "${searchQuery}"` 
    : selectedCategory?.name || selectedCategoryValue || "Products";
  const pageDescription = searchQuery 
    ? `Found ${filteredProducts.length} results for your search`
    : selectedCategory?.description || "Explore the latest products from this collection.";

  const toggleFavorite = (product) => {
    if (!user) {
      setPendingWishlistProduct(product);
      setIsAuthPopupOpen(true);
      return;
    }

    toggleWishlist(product);
  };

  const handleAuthSuccess = (firebaseUser) => {
    if (pendingWishlistProduct) {
      toggleWishlist(pendingWishlistProduct);
      setPendingWishlistProduct(null);
    }
  };

  return (
    <div style={{ width: "100%", backgroundColor: "#ffffff", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: "40px", paddingBottom: "60px" }}>
      <div style={{ width: "100%", maxWidth: "1800px", paddingLeft: "20px", paddingRight: "20px" }}>
        <div style={{ textAlign: "center", marginBottom: "50px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "400", color: "#333333", margin: "0 0 12px 0", textTransform: "uppercase" }}>
            {pageTitle}
          </h1>
          <p style={{ fontSize: "13px", color: "#666666", lineHeight: "1.6", maxWidth: "600px", margin: "0 auto" }}>
            {pageDescription}
          </p>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
          <span style={{ fontSize: "13px", color: "#999999" }}>
            {loading ? "Loading products..." : `${filteredProducts.length} Results`}
          </span>
          <select value={sortMode} onChange={(event) => setSortMode(event.target.value)} style={{ fontSize: "13px", color: "#333333", border: "1px solid #ddd", padding: "8px 12px", cursor: "pointer", backgroundColor: "#ffffff" }}>
            <option value="recommended">Recommended</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="newest">Newest First</option>
          </select>
        </div>

        {loading ? (
          <div style={{ padding: "80px 20px", textAlign: "center", color: "#666666", border: "1px solid #eeeeee", background: "#fafafa" }}>
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div style={{ padding: "80px 20px", textAlign: "center", border: "1px solid #eeeeee", background: "#fafafa" }}>
            <div style={{ display: "flex", justifyContent: "center", color: "#333333", marginBottom: "18px" }}>
              <HiOutlineShoppingBag size={44} />
            </div>
            <h2 style={{ margin: "0 0 10px", fontSize: "24px", fontWeight: 500, color: "#222222" }}>
              Products not available
            </h2>
            <p style={{ margin: "0 auto", maxWidth: "420px", fontSize: "14px", lineHeight: 1.7, color: "#666666" }}>
              There are no products in this category right now. Please check back soon for new arrivals.
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px", marginBottom: "40px" }}>
            {sortedProducts.map((product) => {
              const productImage = getProductImage(product);
              const productColors = getProductColors(product);

              return (
                <div key={product.id}>
                  <div style={{ position: "relative", backgroundColor: "#f5f5f5", aspectRatio: "1", marginBottom: "12px", overflow: "hidden" }}>
                    <Link href={`/products/${product.id}`}>
                      <div style={{ width: "100%", height: "100%", cursor: "pointer" }}>
                        {productImage ? (
                          <img
                            src={productImage}
                            alt={product.name || product.title || "Product"}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#999999", fontSize: "13px" }}>
                            Image coming soon
                          </div>
                        )}
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(product)}
                      style={{
                        position: "absolute",
                        top: "12px",
                        right: "12px",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "20px",
                        padding: "4px",
                      }}
                    >
                      {isInWishlist(product.id) ? (
                        <HiHeart size={24} color="#333333" fill="#333333" />
                      ) : (
                        <HiOutlineHeart size={24} color="#333333" />
                      )}
                    </button>
                  </div>

                  <div>
                    <Link href={`/products/${product.id}`}>
                      <div>
                        {product.brand && (
                          <p style={{ fontSize: "11px", fontWeight: "600", color: "#333333", margin: "0 0 4px 0", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                            {product.brand}
                          </p>
                        )}
                        <p style={{ fontSize: "13px", color: "#333333", margin: "0 0 8px 0", lineHeight: "1.4" }}>
                          {product.name || product.title || "Untitled product"}
                        </p>
                        <p style={{ fontSize: "13px", fontWeight: "600", color: "#333333", margin: "0 0 8px 0" }}>
                          {formatProductPrice(product)}
                        </p>
                      </div>
                    </Link>

                    {productColors.length > 0 && (
                      <div style={{ display: "flex", gap: "6px" }}>
                        {productColors.map((color, index) => (
                          <div
                            key={`${color.name}-${color.code}-${index}`}
                            style={{
                              width: "16px",
                              height: "16px",
                              backgroundColor: color.code || "#cccccc",
                              border: "1px solid #999",
                              borderRadius: "2px",
                            }}
                            title={color.name}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <AuthPopup
        isOpen={isAuthPopupOpen}
        onClose={() => {
          setIsAuthPopupOpen(false);
          setPendingWishlistProduct(null);
        }}
        onAuthenticated={handleAuthSuccess}
      />
    </div>
  );
}
