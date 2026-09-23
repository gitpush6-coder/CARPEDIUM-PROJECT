"use client";

import { useEffect, useMemo, useState, memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";
import SiteShell from "../layout/SiteShell";
import colors from "@/theme/colors";
import spacing from "@/theme/spacing";

const normalize = (value) => String(value || "").trim().toLowerCase();

const getProductImage = (product) =>
  product?.thumbnail || product?.galleryImages?.[0] || "";

const fillProductSlots = (items, count, prefix) => [
  ...items.slice(0, count),
  ...Array.from({ length: Math.max(0, count - items.length) }, (_, index) => ({
    id: `dummy-${prefix}-${index}`,
    isDummy: true,
  })),
];

const isAllShoesValue = (value) =>
  value === "all shoes" || value === "all-shoes" || value === "shoes";

const isShoesValue = (value) =>
  isAllShoesValue(value) ||
  value === "shoe" ||
  value === "footwear" ||
  value === "sneakers" ||
  value.endsWith("-shoes") ||
  value.endsWith("-footwear") ||
  value.endsWith("-sneakers") ||
  value.includes(" shoes") ||
  value.includes(" footwear") ||
  value.includes(" sneakers");

const getCategoryValues = (category) =>
  [category.id, category.slug, category.name].filter(Boolean).map(normalize);

const categoryMatchesAllShoes = (category) => {
  const categoryValues = getCategoryValues(category);

  return categoryValues.some(isAllShoesValue);
};

const categoryMatchesShoes = (category) => {
  const categoryValues = [category.id, category.slug, category.name]
    .filter(Boolean)
    .map(normalize);

  return categoryValues.some(isShoesValue);
};

const productMatchesCategory = (product, category) => {
  const productCategoryValues = [
    product.categoryId,
    product.category,
    product.categorySlug,
  ]
    .filter(Boolean)
    .map(normalize);

  if (!category) {
    return productCategoryValues.some(isShoesValue);
  }

  const categoryValues = getCategoryValues(category);

  return categoryValues.some((categoryValue) =>
    productCategoryValues.includes(categoryValue)
  );
};

function CustomerReviews() {
  const { isMax1024, isMax768, isMax480 } = useViewportFlags();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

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
        console.error("Unable to load shoes products:", error);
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
      (error) => console.error("Unable to load shoes categories:", error)
    );

    return () => {
      unsubscribeProducts();
      unsubscribeCategories();
    };
  }, []);

  const shoesCategory = useMemo(
    () =>
      categories.find((category) => categoryMatchesAllShoes(category)) ||
      categories.find((category) => categoryMatchesShoes(category)),
    [categories]
  );

  const shoesProducts = useMemo(
    () =>
      products.filter((product) =>
        productMatchesCategory(product, shoesCategory)
      ),
    [products, shoesCategory]
  );

  const shoesSlots = useMemo(
    () => fillProductSlots(shoesProducts, 6, "shoes"),
    [shoesProducts]
  );

  return (
    <section
      style={{
        width: "100%",
        paddingTop: spacing.lg,
        paddingBottom: spacing.lg,
        background: colors.background,
      }}
    >
      <SiteShell>
        <div
          style={{
            height: "50px",
            fontSize: "16px",
            fontFamily: "Times New Roman, serif",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            paddingBottom: spacing.md,
          }}
        >
          Customer Reviews
        </div>

        {loading ? (
          <div
            style={{
              padding: "60px 20px",
              textAlign: "center",
              background: "#f8f8f8",
              color: "#777777",
              fontSize: "14px",
              fontFamily: "Georgia, serif",
            }}
          >
            Loading products...
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMax480
                ? "1fr"
                : isMax768
                  ? "repeat(2, minmax(0, 1fr))"
                  : isMax1024
                    ? "repeat(3, minmax(0, 1fr))"
                    : "repeat(6, minmax(0, 1fr))",
              gap: isMax768 ? "18px" : "24px",
            }}
          >
            {shoesSlots.map((product) => {
              if (product.isDummy) {
                return (
                  <div
                    key={product.id}
                    style={{
                      color: "inherit",
                      textAlign: "start",
                      textDecoration: "none",
                    }}
                  >
                    <div
                      style={{
                        background: "#f3f3f3",
                        height: isMax768 ? "auto" : "280px",
                        aspectRatio: isMax768 ? "3 / 4" : undefined,
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#9a9a9a",
                        fontSize: "13px",
                        fontFamily: "Georgia, serif",
                      }}
                    >
                      Product coming soon
                    </div>

                    <p
                      style={{
                        marginTop: "14px",
                        marginBottom: 0,
                        fontSize: "12px",
                        minHeight: "18px",
                        fontFamily: "Georgia, serif",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        color: "#999999",
                      }}
                    >
                      Carpe Diem
                    </p>
                    <p
                      style={{
                        marginTop: "6px",
                        marginBottom: 0,
                        fontSize: "14px",
                        minHeight: "36px",
                        fontFamily: "Georgia, serif",
                        display: "flex",
                        alignItems: "flex-start",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        lineHeight: 1.3,
                        color: "#999999",
                      }}
                    >
                      Coming soon
                    </p>
                  </div>
                );
              }

              const productImage = getProductImage(product);

              return (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  style={{
                    color: "inherit",
                    textAlign: "start",
                    textDecoration: "none",
                  }}
                >
                  <div
                    style={{
                      background: "#f3f3f3",
                      height: isMax768 ? "auto" : "280px",
                      aspectRatio: isMax768 ? "3 / 4" : undefined,
                      overflow: "hidden",
                      position: "relative",
                    }}
                    onMouseEnter={(event) => {
                      const img = event.currentTarget.querySelector("img");
                      if (img) img.style.transform = "scale(1.02)";
                    }}
                    onMouseLeave={(event) => {
                      const img = event.currentTarget.querySelector("img");
                      if (img) img.style.transform = "scale(1)";
                    }}
                  >
                    {productImage ? (
                      <Image
                        src={productImage}
                        title={product.name || product.title || "Product"}
                        alt={product.name || product.title || "Product"}
                        fill
                        sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
                        style={{
                          objectFit: "cover",
                          transition: "transform 0.5s ease",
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
                          color: "#777777",
                          fontSize: "13px",
                          fontFamily: "Georgia, serif",
                        }}
                      >
                        Image coming soon
                      </div>
                    )}
                  </div>

                  {product.brand && (
                    <p
                      style={{
                        marginTop: "14px",
                        marginBottom: 0,
                        fontSize: "12px",
                        minHeight: "18px",
                        fontFamily: "Georgia, serif",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        color: "#555555",
                      }}
                    >
                      {product.brand}
                    </p>
                  )}

                  <p
                    style={{
                      marginTop: product.brand ? "6px" : "14px",
                      marginBottom: 0,
                      fontSize: "14px",
                      minHeight: "36px",
                      fontFamily: "Georgia, serif",
                      display: "flex",
                      alignItems: "flex-start",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      lineHeight: 1.3,
                    }}
                  >
                    {product.name || product.title || "Untitled product"}
                  </p>
                </Link>
              );
            })}
          </div>
        )}

        <div style={{ height: "60px" }} />
      </SiteShell>
    </section>
  );
}

export default memo(CustomerReviews);
