"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { HiOutlineAdjustmentsHorizontal, HiOutlineShoppingBag } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AuthPopup from "@/components/shared/AuthPopup";
import Pagination from "@/components/shared/Pagination";
import ShopFilters from "./ShopFilters";
import ProductCard from "./ProductCard";
import StorefrontSearchField from "./StorefrontSearchField";
import StorefrontFilterChips from "./StorefrontFilterChips";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { useViewportFlags } from "@/lib/useViewportFlags";
import colors from "@/theme/colors";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

const normalize = (value) => String(value || "").trim().toLowerCase();

const formatProductPrice = (product) => {
  const price = product.salePrice || product.price;
  if (price === undefined || price === null || price === "") return "";
  return String(price).startsWith("Rs.") ? String(price) : `Rs. ${price}`;
};

const getProductColors = (product) =>
  (product.colors || [])
    .map((color) => {
      if (typeof color === "string") {
        return { name: color, code: "" };
      }

      return { name: color.colorName || "", code: color.colorCode || "" };
    })
    .filter((color) => color.name || color.code);

export default function ProductsGrid({ selectedCategoryValue = "", searchQuery = "" }) {
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isMax768 } = useViewportFlags();
  const [pendingWishlistProduct, setPendingWishlistProduct] = useState(null);
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortMode, setSortMode] = useState("newest");
  const [searchInput, setSearchInput] = useState(searchQuery || "");
  const [brandFilter, setBrandFilter] = useState("");
  const [sizeFilter, setSizeFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(selectedCategoryValue || "");
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setProducts(snapshot.docs.map((productDocument) => ({ id: productDocument.id, ...productDocument.data() })));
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
        setCategories(snapshot.docs.map((categoryDocument) => ({ id: categoryDocument.id, ...categoryDocument.data() })));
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
    const categoryValue = normalize(categoryFilter || selectedCategoryValue);
    if (!categoryValue) return null;

    return categories.find((category) => [category.id, category.slug, category.name].filter(Boolean).map(normalize).includes(categoryValue));
  }, [categories, categoryFilter, selectedCategoryValue]);

  const filteredProducts = useMemo(() => {
    let filtered = products;

    const activeCategoryValue = categoryFilter || selectedCategoryValue;
    if (activeCategoryValue) {
      const categoryValues = selectedCategory ? [selectedCategory.id, selectedCategory.slug, selectedCategory.name] : [activeCategoryValue];
      const normalizedCategoryValues = categoryValues.filter(Boolean).map(normalize);

      filtered = filtered.filter((product) => {
        const productCategoryValues = [product.categoryId, product.category, product.categorySlug].filter(Boolean).map(normalize);
        return normalizedCategoryValues.some((categoryValue) => productCategoryValues.includes(categoryValue));
      });
    }

    const trimmedSearch = normalize(searchInput || searchQuery);
    if (trimmedSearch) {
      filtered = filtered.filter((product) => {
        const productName = normalize(product.name || product.title || "");
        const productDescription = normalize(product.description || "");
        return productName.includes(trimmedSearch) || productDescription.includes(trimmedSearch);
      });
    }

    if (brandFilter) {
      filtered = filtered.filter((product) => normalize(product.brand) === normalize(brandFilter));
    }

    if (sizeFilter) {
      filtered = filtered.filter((product) => {
        const sizes = Array.isArray(product.sizes) ? product.sizes : String(product.sizes || "").split(",");
        const variantSizes = (product.variants || []).map((variant) => variant.size);
        return [...sizes, ...variantSizes].map(normalize).includes(normalize(sizeFilter));
      });
    }

    if (colorFilter) {
      filtered = filtered.filter((product) => getProductColors(product).some((color) => normalize(color.name || color.code) === normalize(colorFilter)));
    }

    if (priceFilter) {
      const [min, max] = priceFilter.split("-").map(Number);
      filtered = filtered.filter((product) => {
        const amount = parseFloat(formatProductPrice(product).replace(/[^0-9.]/g, "")) || 0;
        return amount >= min && (!max || amount <= max);
      });
    }

    if (availabilityFilter) {
      filtered = filtered.filter((product) => {
        const stockValue = normalize(product.availability || product.inStock || product.stockStatus || "");
        if (availabilityFilter === "in-stock") return stockValue === "in stock" || stockValue === "instock" || stockValue === "available" || stockValue === "yes" || stockValue === "true" || !stockValue;
        return stockValue === "out of stock" || stockValue === "outofstock" || stockValue === "unavailable" || stockValue === "false";
      });
    }

    return filtered;
  }, [availabilityFilter, brandFilter, categoryFilter, colorFilter, priceFilter, products, searchInput, searchQuery, selectedCategory, selectedCategoryValue, sizeFilter]);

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
    if (sortMode === "popularity") {
      return items.sort((a, b) => (b.popularity || b.salesCount || 0) - (a.popularity || a.salesCount || 0));
    }
    return items;
  }, [filteredProducts, sortMode]);

  const pageTitle = searchInput || searchQuery ? `Search Results for “${searchInput || searchQuery}”` : selectedCategory?.name || selectedCategoryValue || "Shop";
  const pageDescription = searchInput || searchQuery ? `Found ${filteredProducts.length} results for your search.` : "Discover premium clothing and custom printing products.";
  const filterOptions = useMemo(() => {
    const brands = [...new Set(products.map((product) => product.brand).filter(Boolean))].sort();
    const sizes = [...new Set(products.flatMap((product) => {
      const productSizes = Array.isArray(product.sizes) ? product.sizes : String(product.sizes || "").split(",");
      return [...productSizes, ...(product.variants || []).map((variant) => variant.size)].filter(Boolean).map((size) => String(size).trim());
    }))].sort();
    const colors = [...new Set(products.flatMap((product) => getProductColors(product).map((color) => color.name || color.code).filter(Boolean)))].sort();
    return { brands, sizes, colors };
  }, [products]);

  const searchSuggestions = useMemo(() => {
    const suggestions = [];

    categories.forEach((category) => {
      if (category.name) {
        suggestions.push({ label: category.name, value: category.slug || category.id, meta: "Category" });
      }
    });

    filterOptions.brands?.forEach((brand) => {
      suggestions.push({ label: brand, value: brand, meta: "Brand" });
    });

    filterOptions.colors?.forEach((color) => {
      suggestions.push({ label: color, value: color, meta: "Color" });
    });

    products.slice(0, 8).forEach((product) => {
      const label = product.name || product.title || "";
      if (label) {
        suggestions.push({ label, value: label, meta: "Product" });
      }
    });

    return suggestions.filter((suggestion, index, array) => {
      const lowerLabel = String(suggestion.label || "").trim().toLowerCase();
      return lowerLabel && array.findIndex((item) => String(item.label || "").trim().toLowerCase() === lowerLabel) === index;
    }).slice(0, 10);
  }, [categories, filterOptions.brands, filterOptions.colors, products]);

  const activeFilterChips = useMemo(() => {
    const chips = [];
    const categoryLabel = selectedCategory?.name || categoryFilter || "";
    if (categoryLabel) {
      chips.push({ id: "category", label: `Category: ${categoryLabel}` });
    }
    if (brandFilter) {
      chips.push({ id: "brand", label: `Brand: ${brandFilter}` });
    }
    if (sizeFilter) {
      chips.push({ id: "size", label: `Size: ${sizeFilter}` });
    }
    if (colorFilter) {
      chips.push({ id: "color", label: `Color: ${colorFilter}` });
    }
    if (priceFilter) {
      const priceMap = { "0-499": "Under Rs. 500", "500-999": "Rs. 500 - 999", "1000-1999": "Rs. 1,000 - 1,999", "2000-": "Rs. 2,000+" };
      chips.push({ id: "price", label: `Price: ${priceMap[priceFilter] || priceFilter}` });
    }
    if (availabilityFilter) {
      chips.push({ id: "availability", label: `Availability: ${availabilityFilter === "in-stock" ? "In stock" : "Out of stock"}` });
    }
    if (searchInput || searchQuery) {
      chips.push({ id: "search", label: `Search: ${searchInput || searchQuery}` });
    }
    return chips;
  }, [availabilityFilter, brandFilter, categoryFilter, colorFilter, priceFilter, searchInput, searchQuery, selectedCategory, sizeFilter]);

  const pageSize = isMax768 ? 6 : 8;
  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedProducts = sortedProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleFavorite = (product) => {
    if (!user) {
      setPendingWishlistProduct(product);
      setIsAuthPopupOpen(true);
      return;
    }
    toggleWishlist(product);
  };

  const handleAuthSuccess = () => {
    if (pendingWishlistProduct) {
      toggleWishlist(pendingWishlistProduct);
      setPendingWishlistProduct(null);
    }
  };

  const handleSearchSubmit = (nextValue) => {
    const normalizedValue = String(nextValue || "").trim();
    setSearchInput(normalizedValue);
    setPage(1);
  };

  const removeFilter = (filterId) => {
    if (filterId === "search") {
      setSearchInput("");
      return;
    }
    if (filterId === "brand") {
      setBrandFilter("");
      return;
    }
    if (filterId === "size") {
      setSizeFilter("");
      return;
    }
    if (filterId === "color") {
      setColorFilter("");
      return;
    }
    if (filterId === "price") {
      setPriceFilter("");
      return;
    }
    if (filterId === "availability") {
      setAvailabilityFilter("");
      return;
    }
    if (filterId === "category") {
      setCategoryFilter("");
      return;
    }
  };

  const resetFilters = () => {
    setSearchInput("");
    setBrandFilter("");
    setSizeFilter("");
    setColorFilter("");
    setPriceFilter("");
    setAvailabilityFilter("");
    setCategoryFilter("");
    setSortMode("newest");
    setPage(1);
    setDrawerOpen(false);
  };

  return (
    <div style={{ width: "100%", backgroundColor: colors.background, display: "flex", justifyContent: "center", padding: `${spacing.xl} 0 ${spacing.xxxl}` }}>
      <div style={{ width: "100%", maxWidth: "1280px", padding: `0 ${isMax768 ? spacing.md : spacing.lg}` }}>
        <div style={{ textAlign: "left", marginBottom: spacing.xl }}>
          <h1 style={{ fontSize: isMax768 ? "28px" : "36px", fontWeight: typography.fontWeightRegular, color: colors.text, margin: "0 0 10px", textTransform: "uppercase", fontFamily: typography.fontFamily, letterSpacing: "1px" }}>Shop</h1>
          <p style={{ fontSize: typography.bodySize, color: colors.textSecondary, lineHeight: 1.6, maxWidth: "600px", margin: 0 }}>
            Discover premium clothing and custom printing products.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: spacing.md, marginBottom: spacing.lg }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: spacing.sm, width: "100%" }}>
            <div style={{ flex: "1 1 320px", maxWidth: "520px" }}>
              <StorefrontSearchField
                value={searchInput}
                onChange={(nextValue) => {
                  setSearchInput(nextValue);
                  setPage(1);
                }}
                onSubmit={handleSearchSubmit}
                suggestions={searchSuggestions}
              />
            </div>

            {isMax768 && (
              <button type="button" onClick={() => setDrawerOpen(true)} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", width: "fit-content", border: `1px solid ${colors.borderSoft}`, borderRadius: radius.pill, padding: "10px 14px", background: colors.background, color: colors.text, cursor: "pointer", fontSize: typography.captionSize, fontWeight: typography.fontWeightSemibold, fontFamily: typography.fontFamily }}>
                <HiOutlineAdjustmentsHorizontal size={16} />
                Filters
              </button>
            )}
          </div>

          <StorefrontFilterChips filters={activeFilterChips} onRemoveFilter={removeFilter} onClearAll={resetFilters} />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md, gap: spacing.sm, flexWrap: "wrap" }}>
          <span style={{ fontSize: typography.captionSize, color: colors.textSecondary, textTransform: "uppercase", letterSpacing: "0.8px" }}>
            {loading ? "Loading products..." : `${sortedProducts.length} results`}
          </span>
          <select value={sortMode} onChange={(event) => { setSortMode(event.target.value); setPage(1); }} style={{ fontSize: typography.bodySize, color: colors.text, border: `1px solid ${colors.borderSoft}`, borderRadius: radius.md, padding: "10px 12px", cursor: "pointer", backgroundColor: colors.background, fontFamily: typography.fontFamilySans }}>
            <option value="newest">Newest</option>
            <option value="price-low">Price Low → High</option>
            <option value="price-high">Price High → Low</option>
            <option value="popularity">Popularity</option>
          </select>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "260px minmax(0, 1fr)", gap: spacing.lg, alignItems: "start" }}>
          {!isMax768 ? (
            <ShopFilters
              categories={categories}
              filterOptions={filterOptions}
              selectedCategoryValue={selectedCategoryValue}
              categoryFilter={categoryFilter}
              onCategoryChange={(value) => { setCategoryFilter(value); setPage(1); }}
              brandFilter={brandFilter}
              onBrandChange={(value) => { setBrandFilter(value); setPage(1); }}
              sizeFilter={sizeFilter}
              onSizeChange={(value) => { setSizeFilter(value); setPage(1); }}
              colorFilter={colorFilter}
              onColorChange={(value) => { setColorFilter(value); setPage(1); }}
              priceFilter={priceFilter}
              onPriceChange={(value) => { setPriceFilter(value); setPage(1); }}
              availabilityFilter={availabilityFilter}
              onAvailabilityChange={(value) => { setAvailabilityFilter(value); setPage(1); }}
              onClearFilters={resetFilters}
            />
          ) : null}

          <div>
            {loading ? (
              <div style={{ padding: spacing.xxxl, textAlign: "center", color: colors.textSecondary, border: `1px solid ${colors.borderSoft}`, borderRadius: radius.lg, background: colors.surfaceAlt }}>
                Loading products...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div style={{ padding: spacing.xxxl, textAlign: "center", border: `1px solid ${colors.borderSoft}`, borderRadius: radius.lg, background: colors.surfaceAlt, boxShadow: shadows.card }}>
                <div style={{ display: "flex", justifyContent: "center", color: colors.text, marginBottom: spacing.md }}>
                  <HiOutlineShoppingBag size={44} />
                </div>
                <h2 style={{ margin: "0 0 10px", fontSize: "24px", fontWeight: typography.fontWeightSemibold, color: colors.text, fontFamily: typography.fontFamily }}>No Products Found</h2>
                <p style={{ margin: "0 auto 20px", maxWidth: "420px", fontSize: typography.bodySize, lineHeight: 1.7, color: colors.textSecondary }}>
                  Try adjusting your search or filters to find the right items.
                </p>
                <button type="button" onClick={resetFilters} style={{ border: `1px solid ${colors.borderSoft}`, borderRadius: radius.pill, background: colors.text, color: colors.primaryInverse, padding: "12px 18px", cursor: "pointer", fontSize: typography.bodySize, fontWeight: typography.fontWeightSemibold, fontFamily: typography.fontFamily }}>
                  Browse All Products
                </button>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "repeat(2, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))", gap: spacing.md, marginBottom: spacing.lg }}>
                {pagedProducts.map((product) => {
                  const cardProduct = {
                    ...product,
                    id: product.id,
                    name: product.name || product.title || "Untitled product",
                    images: [product.thumbnail || product.galleryImages?.[0] || product.imageUrl || product.image || ""].filter(Boolean),
                    price: Number(product.salePrice ?? product.price ?? 0),
                    comparePrice: product.comparePrice ?? product.price ?? null,
                  };

                  return (
                    <div key={product.id} style={{ transition: "transform 0.2s ease, box-shadow 0.2s ease" }}>
                      <ProductCard product={cardProduct} onWishlistToggle={toggleFavorite} isWishlisted={isInWishlist(product.id)} />
                    </div>
                  );
                })}
              </div>
            )}

            {!loading && sortedProducts.length > pageSize && (
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(nextPage) => setPage(nextPage)} label="Page" style={{ justifyContent: "center" }} />
            )}
          </div>
        </div>
      </div>

      {isMax768 ? (
        <ShopFilters
          categories={categories}
          filterOptions={filterOptions}
          selectedCategoryValue={selectedCategoryValue}
          categoryFilter={categoryFilter}
          onCategoryChange={(value) => { setCategoryFilter(value); setPage(1); }}
          brandFilter={brandFilter}
          onBrandChange={(value) => { setBrandFilter(value); setPage(1); }}
          sizeFilter={sizeFilter}
          onSizeChange={(value) => { setSizeFilter(value); setPage(1); }}
          colorFilter={colorFilter}
          onColorChange={(value) => { setColorFilter(value); setPage(1); }}
          priceFilter={priceFilter}
          onPriceChange={(value) => { setPriceFilter(value); setPage(1); }}
          availabilityFilter={availabilityFilter}
          onAvailabilityChange={(value) => { setAvailabilityFilter(value); setPage(1); }}
          onClearFilters={resetFilters}
          isMobileOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        />
      ) : null}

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
