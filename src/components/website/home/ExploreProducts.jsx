"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";
import SiteShell from "../layout/SiteShell";
import colors from "@/theme/colors";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

const ITEMS_PER_PAGE = 4;

const normalize = (value) => String(value || "").trim().toLowerCase();

const getProductImage = (product) =>
  product?.thumbnail || product?.galleryImages?.[0] || "";

const categoryMatchesProduct = (category, product) => {
  const categoryValues = [category.id, category.slug, category.name]
    .filter(Boolean)
    .map(normalize);

  const productCategoryValues = [
    product.categoryId,
    product.category,
    product.categorySlug,
  ]
    .filter(Boolean)
    .map(normalize);

  return categoryValues.some((value) => productCategoryValues.includes(value));
};

export default function ExploreProducts() {
  const { isMax1024, isMax768, isMax480 } = useViewportFlags();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    const unsubscribeCategories = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const categoryItems = snapshot.docs
          .map((categoryDocument) => ({
            id: categoryDocument.id,
            ...categoryDocument.data(),
          }))
          .filter((category) => category.name)
          .sort((a, b) => {
            const aCreatedAt = a.createdAt?.toMillis?.() || 0;
            const bCreatedAt = b.createdAt?.toMillis?.() || 0;

            if (aCreatedAt && bCreatedAt) return aCreatedAt - bCreatedAt;

            return a.name.localeCompare(b.name);
          });

        setCategories(categoryItems);
      },
      (error) => console.error("Unable to load explore categories:", error)
    );

    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setProducts(
          snapshot.docs.map((productDocument) => ({
            id: productDocument.id,
            ...productDocument.data(),
          }))
        );
      },
      (error) => console.error("Unable to load explore products:", error)
    );

    return () => {
      unsubscribeCategories();
      unsubscribeProducts();
    };
  }, []);

  const categoryCards = useMemo(
    () =>
      categories.map((category) => ({
        category,
        product: products.find((product) => categoryMatchesProduct(category, product)),
      })),
    [categories, products]
  );

  const totalPages = Math.max(1, Math.ceil(categoryCards.length / ITEMS_PER_PAGE));
  const visiblePage = Math.min(currentPage, totalPages - 1);
  const visibleCards = categoryCards.slice(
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

  return (
    <section
      style={{
        width: "100%",
        paddingTop: spacing.xxl,
        paddingBottom: spacing.lg,
        background: colors.background,
      }}
    >
      <SiteShell>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMax1024 ? "1fr" : "minmax(260px, 1fr) minmax(0, 2fr)",
            columnGap: isMax1024 ? "36px" : "72px",
            rowGap: isMax1024 ? "36px" : "0",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ paddingTop: "8px" }}>
          <p
            style={{
              fontSize: "15px",
              textTransform: "uppercase",
              letterSpacing: "1.4px",
              color: colors.textSecondary,
              margin: 0,
              fontFamily: typography.fontFamily,
            }}
          >
            Explore all products
          </p>

          <h2
            style={{
              fontSize: isMax1024 ? "72px" : "100px",
              lineHeight: 1,
              fontWeight: 400,
              margin: "8px 0 0",
              fontFamily: typography.fontFamily,
            }}
          >
            {products.length}
          </h2>

          <div style={{ height: "18px" }} />

          <p
            style={{
              fontSize: "16px",
              fontWeight: 400,
              lineHeight: 1.5,
              color: colors.textSecondary,
              margin: 0,
              maxWidth: "420px",
            }}
          >
            Discover products across every CARPE DIEM category.
          </p>

          <div style={{ height: "24px" }} />

          <Link
            href="/products"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "240px",
              height: "44px",
              background: colors.text,
              color: colors.primaryInverse,
              fontSize: "14px",
              fontWeight: typography.fontWeightSemibold,
              transition: "background 0.3s ease",
              borderRadius: radius.pill,
              textDecoration: "none",
            }}
            onMouseEnter={(event) => {
              event.currentTarget.style.background = "#505050";
            }}
            onMouseLeave={(event) => {
              event.currentTarget.style.background = colors.text;
            }}
          >
            Shop now
          </Link>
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
                    : isMax1024
                      ? "repeat(3, minmax(0, 1fr))"
                      : "repeat(4, minmax(0, 1fr))",
                gap: isMax768 ? "22px" : "36px",
                justifyContent: "space-between",
              }}
            >
              {visibleCards.map(({ category, product }) => {
                const productImage = getProductImage(product);

                return (
                  <Link
                    key={category.id}
                    href={`/products?category=${encodeURIComponent(category.slug || category.id)}`}
                    style={{ textAlign: "center" }}
                  >
                    <div
                      style={{
                        background: colors.surfaceAlt,
                        height: isMax768 ? "auto" : "340px",
                        aspectRatio: isMax768 ? "3 / 4" : undefined,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                        position: "relative",
                        borderRadius: radius.xl,
                        border: `1px solid ${colors.borderSoft}`,
                        boxShadow: shadows.card,
                      }}
                    >
                      {productImage ? (
                        <Image
                          src={productImage}
                          alt={product?.name || category.name}
                          fill
                          sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          style={{
                            objectFit: "cover",
                            transition: "transform 0.5s ease",
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            fontSize: "13px",
                            color: "#777777",
                          }}
                        >
                          Product coming soon
                        </span>
                      )}
                    </div>

                    <p
                      style={{
                        marginTop: "12px",
                        fontSize: "15px",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        color: colors.text,
                        fontFamily: typography.fontFamily,
                      }}
                    >
                      {category.name}
                    </p>
                  </Link>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {totalPages > 1 && (
            <>
              <AnimatePresence initial={false}>
                {!isFirstPage && (
                  <motion.button
                    key="previous-categories"
                    type="button"
                    aria-label="Previous categories"
                    onClick={goToPreviousPage}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: "easeInOut" }}
                    style={{
                      position: "absolute",
                      left: 0,
                      top: "140px",
                      width: "56px",
                      height: "60px",
                      background: colors.background,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: colors.primaryInverse,
                      border: `1px solid ${colors.borderSoft}`,
                      boxShadow: shadows.card,
                      cursor: "pointer",
                      borderRadius: radius.pill,
                    }}
                  >
                    <HiOutlineChevronLeft size={28} style={{ color: "#000000" }} />
                  </motion.button>
                )}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {!isLastPage && (
                  <motion.button
                    key="next-categories"
                    type="button"
                    aria-label="Next categories"
                    onClick={goToNextPage}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: "easeInOut" }}
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "140px",
                      width: "56px",
                      height: "60px",
                      background: colors.background,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: colors.primaryInverse,
                      border: `1px solid ${colors.borderSoft}`,
                      boxShadow: shadows.card,
                      cursor: "pointer",
                      borderRadius: radius.pill,
                    }}
                  >
                    <HiOutlineChevronRight size={28} style={{ color: "#000000" }} />
                  </motion.button>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
        </div>
      </SiteShell>
    </section>
  );
}
