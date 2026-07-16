"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useViewportFlags } from "@/lib/useViewportFlags";
import colors from "@/theme/colors";
import radius from "@/theme/radius";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

export default function Hero() {
  const router = useRouter();
  const { isMax768, isMax480 } = useViewportFlags();
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const [isShopHovered, setIsShopHovered] = useState(false);

  useEffect(() => {
    const updateScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 1024);
    };

    updateScreenSize();
    window.addEventListener("resize", updateScreenSize);

    return () => window.removeEventListener("resize", updateScreenSize);
  }, []);

  const handleNavigateToProducts = () => {
    router.push("/products");
  };

  return (
    <section
      role="link"
      tabIndex={0}
      onClick={handleNavigateToProducts}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          handleNavigateToProducts();
        }
      }}
      style={{
        position: "relative",
        width: "100%",
        height: isMax768 ? "min(74dvh, 620px)" : "78vh",
        minHeight: isMax768 ? "460px" : undefined,
        overflow: "hidden",
        backgroundColor: colors.background,
        borderBottom: `1px solid ${colors.borderSoft}`,
        cursor: "pointer",
      }}
    >
      <video
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.9)",
        }}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      >
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(90deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.16) 45%, rgba(0,0,0,0.22) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: isMax768 ? "24px" : isLargeScreen ? "80px" : "66px",
          right: isMax768 ? "24px" : undefined,
          bottom: isMax768 ? "34px" : isLargeScreen ? "54px" : "48px",
          color: colors.primaryInverse,
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: "12px",
          maxWidth: isMax768 ? "100%" : "680px",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 12px",
            border: `1px solid ${colors.primaryInverse}`,
            borderRadius: radius.pill,
            background: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(8px)",
            fontSize: typography.captionSize,
            letterSpacing: "1.8px",
            textTransform: "uppercase",
          }}
        >
          Curated essentials
        </div>

        <h1
          style={{
            textTransform: "uppercase",
            fontSize: isMax480 ? "25px" : isMax768 ? "30px" : "36px",
            letterSpacing: isMax480 ? "3px" : isMax768 ? "5px" : "10px",
            fontWeight: 400,
            fontFamily: typography.fontFamily,
            lineHeight: 1.05,
            margin: 0,
          }}
        >
          Summer escape
        </h1>

        <p
          style={{
            fontSize: "16px",
            lineHeight: 1.45,
            fontWeight: 400,
            maxWidth: "720px",
            margin: 0,
            color: "rgba(255,255,255,0.9)",
          }}
        >
          Style for every holiday, from the Hamptons to the Mediterranean.
        </p>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handleNavigateToProducts();
          }}
          onMouseEnter={() => setIsShopHovered(true)}
          onMouseLeave={() => setIsShopHovered(false)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: isMax768 ? "min(230px, 100%)" : "230px",
            height: "44px",
            backgroundColor: isShopHovered ? colors.surfaceAlt : colors.background,
            color: colors.text,
            fontSize: "14px",
            fontWeight: typography.fontWeightSemibold,
            transition: "all 300ms ease",
            border: "none",
            borderRadius: radius.pill,
            marginTop: spacing.xs,
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.18)",
          }}
        >
          Shop now
        </button>
      </div>
    </section>
  );
}
