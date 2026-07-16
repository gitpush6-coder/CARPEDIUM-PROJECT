"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import { HiOutlineXMark, HiOutlineMagnifyingGlass, HiOutlineClock } from "react-icons/hi2";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useViewportFlags } from "@/lib/useViewportFlags";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

const SEARCH_HISTORY_KEY = "carpediem_search_history";
const MAX_HISTORY = 10;

const getSearchHistoryKey = (userId) => {
  return userId ? `${SEARCH_HISTORY_KEY}_${userId}` : SEARCH_HISTORY_KEY;
};

const getSearchHistory = (userId) => {
  if (typeof window === "undefined") return [];
  try {
    const key = getSearchHistoryKey(userId);
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveSearchHistory = (userId, history) => {
  if (typeof window === "undefined") return;
  try {
    const key = getSearchHistoryKey(userId);
    localStorage.setItem(key, JSON.stringify(history));
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Unable to save search history:", error);
    }
  }
};

const addToSearchHistory = (userId, query) => {
  if (!query || query.trim().length === 0) return;
  
  const history = getSearchHistory(userId);
  const normalizedQuery = query.trim();
  
  const filtered = history.filter((item) => item !== normalizedQuery);
  const updated = [normalizedQuery, ...filtered].slice(0, MAX_HISTORY);
  
  saveSearchHistory(userId, updated);
};

const clearSearchHistory = (userId) => {
  saveSearchHistory(userId, []);
};

export default function SearchModal({ isOpen, onClose }) {
  const router = useRouter();
  const { user } = useAuth();
  const { isMax480, isMax768 } = useViewportFlags();
  const [query, setQuery] = useState("");
  const [searchHistory, setSearchHistory] = useState(() => getSearchHistory());
  const [allProducts, setAllProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const inputRef = useRef(null);
  const isAnimating = isOpen;

  useEffect(() => {
    if (!isOpen) {
      const clearTimer = window.setTimeout(() => {
        setAllProducts([]);
        setAllCategories([]);
      }, 0);

      return () => window.clearTimeout(clearTimer);
    }

    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setAllProducts(
          snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
        );
      },
      (error) => {
        if (process.env.NODE_ENV === "development") {
          console.error("Error loading products:", error);
        }
      }
    );

    const unsubscribeCategories = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        setAllCategories(
          snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
        );
      },
      (error) => {
        if (process.env.NODE_ENV === "development") {
          console.error("Error loading categories:", error);
        }
      }
    );

    return () => {
      unsubscribeProducts();
      unsubscribeCategories();
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, user?.uid]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      addToSearchHistory(user?.uid, query);
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
      setQuery("");
      onClose();
    }
  };

  const handleHistoryClick = (historyQuery) => {
    addToSearchHistory(user?.uid, historyQuery);
    router.push(`/products?search=${encodeURIComponent(historyQuery)}`);
    setQuery("");
    onClose();
  };

  const handleProductClick = (productId) => {
    addToSearchHistory(user?.uid, query);
    router.push(`/products/${productId}`);
    setQuery("");
    onClose();
  };

  const handleCategoryClick = (categorySlug) => {
    addToSearchHistory(user?.uid, query);
    router.push(`/products?category=${encodeURIComponent(categorySlug)}`);
    setQuery("");
    onClose();
  };

  const handleClearHistory = () => {
    clearSearchHistory(user?.uid);
    setSearchHistory([]);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  const normalizedQuery = useMemo(() => query.trim().toLowerCase(), [query]);
  const matchedProducts = useMemo(() => {
    if (!normalizedQuery) return [];
    return allProducts
      .filter(
        (product) =>
          (product.name && product.name.toLowerCase().includes(normalizedQuery)) ||
          (product.description && product.description.toLowerCase().includes(normalizedQuery))
      )
      .slice(0, 5);
  }, [allProducts, normalizedQuery]);

  const matchedCategories = useMemo(() => {
    if (!normalizedQuery) return [];
    return allCategories
      .filter(
        (category) =>
          (category.name && category.name.toLowerCase().includes(normalizedQuery)) ||
          (category.description && category.description.toLowerCase().includes(normalizedQuery))
      )
      .slice(0, 5);
  }, [allCategories, normalizedQuery]);

  const hasResults = matchedProducts.length > 0 || matchedCategories.length > 0;
  const shouldShowResults = normalizedQuery.length > 0;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={handleBackdropClick}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.3)",
          zIndex: 9998,
          opacity: isAnimating ? 1 : 0,
          transition: "opacity 0.3s ease-in-out",
        }}
      />

      {/* Full-width search bar from top */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          backgroundColor: "#ffffff",
          borderBottom: "1px solid #e5e5e5",
          zIndex: 9999,
          transform: isAnimating ? "translateY(0)" : "translateY(-100%)",
          transition: "transform 0.3s ease-in-out",
          boxShadow: isAnimating ? "0 4px 12px rgba(0, 0, 0, 0.08)" : "none",
        }}
      >
        {/* Search Input Area */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: isMax480 ? "12px 16px" : isMax768 ? "14px 20px" : "16px 32px",
            gap: "12px",
            maxWidth: "1920px",
            marginLeft: "auto",
            marginRight: "auto",
            width: "100%",
          }}
        >
          <HiOutlineMagnifyingGlass size={isMax480 ? 20 : 24} color="#333333" style={{ flexShrink: 0 }} />
          <form onSubmit={handleSearch} style={{ flex: 1 }}>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search CARPE DIEM"
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                fontSize: isMax480 ? "14px" : "16px",
                color: "#111111",
                fontFamily: "Inter, Arial, sans-serif",
                backgroundColor: "transparent",
                paddingBottom: "8px",
                paddingTop: "8px",
              }}
              autoComplete="off"
            />
          </form>
          <button
            onClick={handleClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#333333",
              flexShrink: 0,
            }}
            title="Close search"
          >
            <HiOutlineXMark size={isMax480 ? 20 : 24} />
          </button>
        </div>

        {/* Search Results */}
        {shouldShowResults && (
          <div
            style={{
              borderTop: "1px solid #e5e5e5",
              maxHeight: "calc(100vh - 80px)",
              overflowY: "auto",
              backgroundColor: "#ffffff",
            }}
          >
            <div
              style={{
                maxWidth: "1920px",
                marginLeft: "auto",
                marginRight: "auto",
                padding: isMax480 ? "12px 16px" : isMax768 ? "14px 20px" : "16px 32px",
                width: "100%",
              }}
            >
              {/* Products Section */}
              {matchedProducts.length > 0 && (
                <div style={{ marginBottom: "24px" }}>
                  <h3
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#666666",
                      margin: "0 0 12px 0",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Products
                  </h3>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMax480 ? "1fr" : isMax768 ? "repeat(2, 1fr)" : "repeat(3, 1fr)",
                      gap: "12px",
                    }}
                  >
                    {matchedProducts.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => handleProductClick(product.id)}
                        style={{
                          display: "flex",
                          gap: "12px",
                          padding: "12px",
                          background: "#f9f9f9",
                          border: "1px solid #e5e5e5",
                          borderRadius: "4px",
                          cursor: "pointer",
                          textAlign: "left",
                          transition: "all 0.2s",
                          alignItems: "center",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#f0f0f0";
                          e.currentTarget.style.borderColor = "#999999";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#f9f9f9";
                          e.currentTarget.style.borderColor = "#e5e5e5";
                        }}
                      >
                        {product.thumbnail && (
                          <Image
                            src={product.thumbnail}
                            alt={product.name}
                            width={50}
                            height={50}
                            style={{
                              width: "50px",
                              height: "50px",
                              objectFit: "cover",
                              borderRadius: "3px",
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p
                            style={{
                              margin: "0 0 4px 0",
                              fontSize: "13px",
                              color: "#333333",
                              fontWeight: 500,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {product.name}
                          </p>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "12px",
                              color: "#999999",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {product.price && `Rs. ${product.price}`}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories Section */}
              {matchedCategories.length > 0 && (
                <div style={{ marginBottom: "24px" }}>
                  <h3
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#666666",
                      margin: "0 0 12px 0",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Categories
                  </h3>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMax480 ? "1fr" : "repeat(auto-fill, minmax(150px, 1fr))",
                      gap: "8px",
                    }}
                  >
                    {matchedCategories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => handleCategoryClick(category.slug || category.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          padding: "10px 12px",
                          background: "#f0f0f0",
                          border: "1px solid #d9d9d9",
                          borderRadius: "4px",
                          cursor: "pointer",
                          textAlign: "left",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#e5e5e5";
                          e.currentTarget.style.borderColor = "#999999";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#f0f0f0";
                          e.currentTarget.style.borderColor = "#d9d9d9";
                        }}
                      >
                        {category.image && (
                          <Image
                            src={category.image}
                            alt={category.name}
                            width={30}
                            height={30}
                            style={{
                              width: "30px",
                              height: "30px",
                              objectFit: "cover",
                              borderRadius: "3px",
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <span
                          style={{
                            fontSize: "13px",
                            color: "#333333",
                            flex: 1,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {category.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* No Results Message */}
              {!hasResults && query.trim().length > 0 && (
                <div
                  style={{
                    padding: "24px",
                    textAlign: "center",
                    color: "#999999",
                    fontSize: "14px",
                  }}
                >
                  No products or categories found for &quot;{query}&quot;
                </div>
              )}

              {/* View All Results Button */}
              {hasResults && (
                <div style={{ marginTop: "16px", textAlign: "center" }}>
                  <button
                    onClick={handleSearch}
                    style={{
                      padding: "10px 24px",
                      background: "#000000",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "3px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      transition: "background 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#333333";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#000000";
                    }}
                  >
                    View All Results
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Search History (when no search query) */}
        {!shouldShowResults && searchHistory.length > 0 && (
          <div
            style={{
              borderTop: "1px solid #e5e5e5",
              maxHeight: "calc(100vh - 80px)",
              overflowY: "auto",
              backgroundColor: "#ffffff",
            }}
          >
            <div
              style={{
                maxWidth: "1920px",
                marginLeft: "auto",
                marginRight: "auto",
                padding: isMax480 ? "12px 16px" : isMax768 ? "14px 20px" : "16px 32px",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "16px",
                }}
              >
                <h3
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#666666",
                    margin: 0,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  Recent Searches
                </h3>
                <button
                  onClick={handleClearHistory}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "12px",
                    color: "#999999",
                    textDecoration: "underline",
                    fontWeight: 400,
                  }}
                >
                  Clear All
                </button>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMax480 ? "1fr" : "repeat(auto-fill, minmax(150px, 1fr))",
                  gap: "8px",
                }}
              >
                {searchHistory.map((historyQuery, index) => (
                  <button
                    key={`${historyQuery}-${index}`}
                    onClick={() => handleHistoryClick(historyQuery)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "10px 12px",
                      background: "#f9f9f9",
                      border: "1px solid #e5e5e5",
                      borderRadius: "4px",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#f0f0f0";
                      e.currentTarget.style.borderColor = "#999999";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#f9f9f9";
                      e.currentTarget.style.borderColor = "#e5e5e5";
                    }}
                  >
                    <HiOutlineClock size={14} color="#999999" style={{ flexShrink: 0 }} />
                    <span
                      style={{
                        fontSize: "13px",
                        color: "#333333",
                        flex: 1,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {historyQuery}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!shouldShowResults && searchHistory.length === 0 && (
          <div
            style={{
              borderTop: "1px solid #e5e5e5",
              padding: isMax480 ? "24px 16px" : isMax768 ? "28px 20px" : "32px 32px",
              textAlign: "center",
              color: "#999999",
              fontSize: "14px",
              maxWidth: "1920px",
              marginLeft: "auto",
              marginRight: "auto",
              width: "100%",
            }}
          >
            No recent searches
          </div>
        )}
      </div>
    </>
  );
}
