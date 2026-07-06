"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";

const ITEMS_PER_PAGE = 4;
const MAX_ITEMS = 12;

const normalize = (value) => String(value || "").trim().toLowerCase();

const getProductImage = (product) =>
  product?.thumbnail ||
  product?.image ||
  product?.galleryImages?.[0] ||
  product?.images?.[0] ||
  "";

export default function RelatedProducts({ currentProduct }) {
  const { isMax768, isMax480 } = useViewportFlags();
  const [firestoreProducts, setFirestoreProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setFirestoreProducts(
          snapshot.docs.map((productDocument) => ({
            id: productDocument.id,
            ...productDocument.data(),
          }))
        );
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load related products:", error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeProducts();
    };
  }, []);

  const currentCategoryValues = useMemo(
    () =>
      [
        currentProduct?.categoryId,
        currentProduct?.categorySlug,
        currentProduct?.category,
      ]
        .filter(Boolean)
        .map(normalize),
    [currentProduct?.categoryId, currentProduct?.categorySlug, currentProduct?.category]
  );

  const relatedProducts = useMemo(
    () =>
      firestoreProducts
        .filter((product) => {
          if (!currentProduct || product.id === currentProduct.id) return false;

          const productCategoryValues = [
            product.categoryId,
            product.categorySlug,
            product.category,
          ]
            .filter(Boolean)
            .map(normalize);
          const isSameCategory = currentCategoryValues.some((categoryValue) =>
            productCategoryValues.includes(categoryValue)
          );

          return isSameCategory;
        })
        .slice(0, MAX_ITEMS),
    [firestoreProducts, currentProduct, currentCategoryValues]
  );

  const displayProducts = useMemo(
    () => [
      ...relatedProducts,
      ...Array.from(
        { length: Math.max(0, MAX_ITEMS - relatedProducts.length) },
        (_, index) => ({
          id: `related-unavailable-${index}`,
          isUnavailable: true,
          brand: currentProduct?.brand || "Carpe Diem",
          name: "Product unavailable",
        })
      ),
    ],
    [relatedProducts, currentProduct?.brand]
  );

  const totalPages = Math.ceil(MAX_ITEMS / ITEMS_PER_PAGE);
  const visiblePage = Math.min(currentPage, totalPages - 1);
  const visibleProducts = displayProducts.slice(
    visiblePage * ITEMS_PER_PAGE,
    visiblePage * ITEMS_PER_PAGE + ITEMS_PER_PAGE
  );
  const isFirstPage = visiblePage === 0;
  const isLastPage = visiblePage === totalPages - 1;

  const goToNextPage = () => {
    setDirection(1);
    setCurrentPage((page) => Math.min(page + 1, totalPages - 1));
  };

  const goToPreviousPage = () => {
    setDirection(-1);
    setCurrentPage((page) => Math.max(page - 1, 0));
  };

  if (!currentProduct || loading) return null;

  return (
    <section
      style={{
        borderTop: "1px solid #d7d7d7",
        paddingLeft: isMax768 ? "18px" : "80px",
        paddingRight: isMax768 ? "18px" : "80px",
        marginTop: "80px",
        marginBottom: "40px",
      }}
    >
      <div
        style={{
          marginTop: "24px",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "24px",
        }}
      >
        <div
          style={{
            fontSize: "14px",
            fontFamily: "Inter, sans-serif",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          You May Also Like
        </div>

        {totalPages > 1 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              aria-label="Previous products"
              aria-disabled={isFirstPage}
              onClick={() => {
                if (!isFirstPage) goToPreviousPage();
              }}
              style={{
                width: "56px",
                height: "60px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "none",
                padding: 0,
                cursor: "pointer",
              }}
            >
              <HiOutlineChevronLeft
                size={38}
                strokeWidth={0.8}
                style={{ color: isFirstPage ? "#c7c7c7" : "#404040" }}
              />
            </button>

            <button
              type="button"
              aria-label="Next products"
              aria-disabled={isLastPage}
              onClick={() => {
                if (!isLastPage) goToNextPage();
              }}
              style={{
                width: "56px",
                height: "60px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "none",
                padding: 0,
                cursor: "pointer",
              }}
            >
              <HiOutlineChevronRight
                size={38}
                strokeWidth={0.8}
                style={{ color: isLastPage ? "#c7c7c7" : "#404040", }}
              />
            </button>
          </div>
        )}
      </div>

      <div style={{ position: "relative", overflow: "hidden" }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={visiblePage}
            initial={{ x: direction * 70, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -70, opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
            style={{
              display: "grid",
              gridTemplateColumns: isMax480
                ? "1fr"
                : isMax768
                  ? "repeat(2, minmax(0, 1fr))"
                  : "repeat(4, minmax(0, 1fr))",
              gap: isMax768 ? "18px" : "28px",
            }}
          >
            {visibleProducts.map((product) => {
              const productImage = getProductImage(product);
              const productTitle = product.name || product.title || "Untitled product";
              const productCard = (
                <>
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
                        {product.isUnavailable ? "Product unavailable" : "Image coming soon"}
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
                        textDecoration: product.isUnavailable ? "none" : "underline",
                        textUnderlineOffset: "2px",
                        color: product.isUnavailable ? "#777777" : "inherit",
                      }}
                    >
                      {product.isUnavailable ? "Not available" : "Shop now"}
                    </span>
                  </div>
                </>
              );

              if (product.isUnavailable) {
                return (
                  <div key={product.id} style={{ color: "inherit" }}>
                    {productCard}
                  </div>
                );
              }

              return (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  style={{
                    color: "inherit",
                    textDecoration: "none",
                  }}
                >
                  {productCard}
                </Link>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
