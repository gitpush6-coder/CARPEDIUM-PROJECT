"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useViewportFlags } from "@/lib/useViewportFlags";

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
        backgroundColor: "#000000",
        borderBottom: "1px solid #d7d7d7",
        cursor: "pointer",
      }}
    >
      {/* video */}
      <video
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
        autoPlay
        muted
        loop
        playsInline
      >
        <source
          src="/videos/hero.mp4"
          type="video/mp4"
        />
      </video>

      {/* overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0, 0, 0, 0.15)",
        }}
      />

      {/* content */}
      <div
        style={{
          position: "absolute",
          left: isMax768 ? "24px" : isLargeScreen ? "80px" : "66px",
          right: isMax768 ? "24px" : undefined,
          bottom: isMax768 ? "34px" : isLargeScreen ? "54px" : "48px",
          color: "#ffffff",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        {/* title */}
        <h1
          style={{
            textTransform: "uppercase",
            fontSize: isMax480 ? "25px" : isMax768 ? "30px" : "36px",
            letterSpacing: isMax480 ? "3px" : isMax768 ? "5px" : "10px",
            fontWeight: 400,
            fontFamily: "Georgia, 'Times New Roman', serif",
            lineHeight: 1.05,
          }}
        >
          SUMMER ESCAPE
        </h1>

        {/* spacing */}
        <div style={{ height: "12px" }} />

        {/* subtitle */}
        <p
          style={{
            fontSize: "16px",
            lineHeight: 1.45,
            fontWeight: 400,
            maxWidth: "720px",
          }}
        >
          Style for every holiday, from the Hamptons to the Mediterranean
        </p>

        {/* spacing */}
        <div style={{ height: "20px" }} />

        {/* button */}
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
            height: "40px",
            backgroundColor: isShopHovered ? "#f3f3f3" : "#ffffff",
            color: "#000000",
            fontSize: "14px",
            fontWeight: 500,
            transition: "all 300ms ease",
          }}
        >
          Shop now
        </button>
      </div>
    </section>
  );
}
