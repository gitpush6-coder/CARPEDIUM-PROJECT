"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import SiteShell from "../layout/SiteShell";
import colors from "@/theme/colors";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

export default function HomeBanner({ page = "home" }) {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    const bannersQuery = query(collection(db, "banners"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      bannersQuery,
      (snapshot) => setBanners(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))),
      (error) => console.error("Unable to load banners:", error)
    );

    return () => unsubscribe();
  }, []);

  const targetPage = useMemo(() => (page || "home").toLowerCase(), [page]);
  const normalizedTarget = targetPage === "products" ? "products" : "home";

  const filteredBanners = useMemo(() => {
    return banners.filter((banner) => {
      if (banner.active !== true) return false;

      const position = `${banner.position || ""}`.toLowerCase();
      const linkUrl = `${banner.linkUrl || ""}`.toLowerCase();

      return position === normalizedTarget || linkUrl === `/${normalizedTarget}`;
    });
  }, [banners, normalizedTarget]);

  if (!filteredBanners.length) return null;

  return (
    <section
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        minHeight: page === "products" ? "auto" : undefined,
        paddingTop: spacing.lg,
        paddingBottom: spacing.lg,
        background: colors.background,
      }}
    >
      <SiteShell>
        <div
          style={{
            width: "100%",
            display: "grid",
            gap: spacing.md,
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          }}
        >
          {filteredBanners.map((banner, index) => {
          const bannerImage = banner.imageUrl || banner.image || banner.url || banner.coverImage || "";
          const href = banner.linkUrl && banner.linkUrl !== "" ? banner.linkUrl : "/products";

          return (
            <Link
              key={banner.id}
              href={href}
              style={{
                border: `1px solid ${colors.borderSoft}`,
                borderRadius: radius.xl,
                overflow: "hidden",
                backgroundColor: colors.surface,
                textDecoration: "none",
                color: "inherit",
                display: "flex",
                flexDirection: "column",
                boxShadow: shadows.card,
              }}
            >
              <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", backgroundColor: colors.surfaceAlt }}>
                {bannerImage ? (
                  <Image
                    src={bannerImage}
                    alt={banner.title || "Banner"}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    style={{ objectFit: "cover", display: "block" }}
                  />
                ) : (
                  <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", color: colors.textSecondary }}>
                    No banner image
                  </div>
                )}
              </div>

              <div style={{ padding: spacing.md, display: "flex", flexDirection: "column", gap: "8px" }}>
                <h2 style={{ margin: 0, fontSize: "20px", fontWeight: typography.fontWeightSemibold, lineHeight: 1.15, fontFamily: typography.fontFamily }}>
                  {banner.title || "Offer"}
                </h2>
                <p style={{ margin: 0, fontSize: typography.smallSize, color: colors.textSecondary, lineHeight: 1.5 }}>
                  {banner.subtitle || "Updated from admin banners"}
                </p>
              </div>
            </Link>
          );
        })}
        </div>
      </SiteShell>
    </section>
  );
}
