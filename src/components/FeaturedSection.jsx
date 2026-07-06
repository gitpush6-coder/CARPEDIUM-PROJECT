"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";

const getProductImage = (product) =>
  product?.thumbnail || product?.galleryImages?.[0] || "";

const fillProductSlots = (items, count) => [
  ...items.slice(0, count),
  ...Array.from({ length: Math.max(0, count - items.length) }, (_, index) => ({
    id: `dummy-featured-${index}`,
    isDummy: true,
  })),
];

export default function FeaturedSection() {
  const { isMax1024, isMax768, isMax480 } = useViewportFlags();
  const [products, setProducts] = useState([]);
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
        console.error("Unable to load featured products:", error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeProducts();
    };
  }, []);

  const featuredProducts = useMemo(
    () => products.filter((product) => product.featured).slice(0, 4),
    [products]
  );

  const featuredSlots = useMemo(
    () => fillProductSlots(featuredProducts, 4),
    [featuredProducts]
  );

  return (
    <section>
      <div style={{ height: "40px" }} />

      <div style={{ borderTop: "1px solid #d7d7d7" }} />

      <div style={{ height: "50px" }} />

      <div
        style={{
          height: "40px",
          fontSize: "14px",
          fontFamily: "Inter, sans-serif",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.5px",
        }}
      >
        Featured Products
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
                  : "repeat(4, minmax(0, 1fr))",
            gap: isMax768 ? "18px" : "28px",
          }}
        >
          {featuredSlots.map((product) => {
            if (product.isDummy) {
              return (
                <div
                  key={product.id}
                  style={{
                    color: "inherit",
                    textDecoration: "none",
                  }}
                >
                  <div
                    style={{
                      overflow: "hidden",
                      background: "#f3f3f3",
                      height: isMax768 ? "auto" : "420px",
                      aspectRatio: isMax768 ? "3 / 4" : undefined,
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

                  <div>
                    <p
                      style={{
                        height: "24px",
                        margin: "12px 0 0",
                        fontSize: "12px",
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        display: "flex",
                        alignItems: "end",
                        letterSpacing: "0.5px",
                        color: "#999999",
                      }}
                    >
                      Carpe Diem
                    </p>
                    <p
                      style={{
                        minHeight: "38px",
                        margin: "4px 0 8px",
                        fontSize: "14px",
                        fontFamily: "Georgia, serif",
                        fontWeight: 400,
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        lineHeight: 1.35,
                        color: "#999999",
                      }}
                    >
                      Coming soon
                    </p>
                  </div>
                </div>
              );
            }

            const productImage = getProductImage(product);
            const productTitle = product.name || product.title || "Untitled product";

            return (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                style={{
                  color: "inherit",
                  textDecoration: "none",
                }}
              >
                <div
                  style={{
                    overflow: "hidden",
                    background: "#f3f3f3",
                    height: isMax768 ? "auto" : "420px",
                    aspectRatio: isMax768 ? "3 / 4" : undefined,
                  }}
                >
                  {productImage ? (
                    <img
                      src={productImage}
                      alt={productTitle}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform 0.5s ease",
                      }}
                      onMouseEnter={(event) => {
                        event.currentTarget.style.transform = "scale(1.02)";
                      }}
                      onMouseLeave={(event) => {
                        event.currentTarget.style.transform = "scale(1)";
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

                <div>
                  {product.brand && (
                    <p
                      style={{
                        height: "24px",
                        margin: "12px 0 0",
                        fontSize: "12px",
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        display: "flex",
                        alignItems: "end",
                        letterSpacing: "0.5px",
                        color: "#555555",
                      }}
                    >
                      {product.brand}
                    </p>
                  )}

                  <p
                    style={{
                      minHeight: "38px",
                      margin: product.brand ? "4px 0 8px" : "12px 0 8px",
                      fontSize: "14px",
                      fontFamily: "Georgia, serif",
                      fontWeight: 400,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      lineHeight: 1.35,
                    }}
                  >
                    {productTitle}
                  </p>

                  <span
                    style={{
                      fontSize: "14px",
                      fontFamily: "Georgia, serif",
                      fontWeight: 400,
                      textDecoration: "underline",
                      textUnderlineOffset: "2px",
                    }}
                  >
                    Shop now
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div style={{ height: "40px" }} />

      <div style={{ borderTop: "1px solid #d7d7d7" }} />
    </section>
  );
}
