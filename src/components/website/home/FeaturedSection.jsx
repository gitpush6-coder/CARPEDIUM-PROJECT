"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";
import SiteShell from "../layout/SiteShell";
import colors from "@/theme/colors";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

const categorySlugs = ["t-shirts", "oversized-t-shirts", "custom-printing"];

const getCategoryImage = (category) =>
  category?.thumbnail || category?.image || category?.galleryImages?.[0] || "";

export default function FeaturedSection() {
  const { isMax768, isMax480 } = useViewportFlags();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeCategories = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const categoryItems = snapshot.docs
          .map((categoryDocument) => ({
            id: categoryDocument.id,
            ...categoryDocument.data(),
          }))
          .filter((category) => category.name);

        setCategories(categoryItems);
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load categories:", error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeCategories();
    };
  }, []);

  const featuredCategories = useMemo(() => {
    return categorySlugs
      .map((slug) => categories.find((category) => category.slug === slug))
      .filter(Boolean)
      .slice(0, 3);
  }, [categories]);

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
            fontFamily: typography.fontFamily,
            fontWeight: typography.fontWeightSemibold,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            color: colors.text,
            display: "flex",
            alignItems: "center",
            paddingBottom: spacing.md,
          }}
        >
          Featured Categories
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
                : "repeat(3, minmax(0, 1fr))",
            gap: isMax768 ? "20px" : "28px",
            alignItems: "start",
          }}
        >
          {featuredCategories.map((category, index) => {
            const categoryImage = getCategoryImage(category);
            const categoryTitle = category.name || "Category";
            const buttonLabel = index === 2 ? "Explore" : "Shop now";
            const destination = `/products?category=${encodeURIComponent(category.slug || category.id)}`;

            return (
              <div
                key={category.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <Link href={destination} style={{ textDecoration: "none", color: "inherit" }}>
                  <div
                    style={{
                      overflow: "hidden",
                      background: colors.surfaceAlt,
                      height: isMax768 ? "auto" : "500px",
                      aspectRatio: isMax768 ? "3 / 4" : undefined,
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: radius.xl,
                      border: `1px solid ${colors.borderSoft}`,
                      boxShadow: shadows.card,
                    }}
                  >
                    {categoryImage ? (
                      <Image
                        src={categoryImage}
                        alt={categoryTitle}
                        fill
                        sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, 33vw"
                        style={{
                          objectFit: "cover",
                          transition: "transform 0.5s ease",
                        }}
                      />
                    ) : null}
                  </div>
                </Link>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start" }}>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "14px",
                      fontFamily: typography.fontFamily,
                      fontWeight: typography.fontWeightBold,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      color: colors.text,
                    }}
                  >
                    {categoryTitle}
                  </p>

                  <Link
                    href={destination}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "auto",
                      minWidth: "0",
                      height: "auto",
                      background: "transparent",
                      color: "#000000",
                      fontSize: "14px",
                      fontWeight: 400,
                      transition: "color 0.3s ease",
                      textDecoration: "none",
                      padding: 0,
                      border: "none",
                      cursor: "pointer",
                    }}
                    onMouseEnter={(event) => {
                      event.currentTarget.style.color = "#505050";
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.color = "#000000";
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        paddingBottom: "2px",
                        borderBottom: `1px solid ${colors.text}`,
                        lineHeight: 1,
                      }}
                    >
                      {buttonLabel}
                    </span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

        <div style={{ paddingTop: spacing.xl, borderTop: `1px solid ${colors.borderSoft}` }} />
      </SiteShell>
    </section>
  );
}
