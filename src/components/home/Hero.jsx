"use client";

import { COLORS } from "@/constants/colors";
import Button from "@/components/common/Button";

const Hero = ({ title = "Carpe Diem", subtitle = "Elevate Your Style", ctaText = "Shop Now", ctaLink = "/products", backgroundImage = "" }) => {
  return (
    <section
      className="hero-section"
      style={{
        position: "relative",
        height: "min(85vh, 700px)",
        minHeight: "500px",
        display: "flex",
        alignItems: "flex-end",
        backgroundColor: COLORS.background.secondary,
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {!backgroundImage && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.text.primary} 100%)`,
          }}
        />
      )}
      
      <div
        className="hero-content"
        style={{
          position: "relative",
          zIndex: 1,
          left: "48px",
          right: "48px",
          bottom: "64px",
          maxWidth: "800px",
        }}
      >
        <h1
          className="hero-title"
          style={{
            fontSize: "72px",
            fontWeight: "700",
            color: COLORS.secondary,
            margin: "0 0 16px 0",
            letterSpacing: "8px",
            textTransform: "uppercase",
            fontFamily: "Georgia, 'Times New Roman', serif",
            lineHeight: 1.1,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            fontSize: "24px",
            color: COLORS.secondary,
            margin: "0 0 32px 0",
            letterSpacing: "2px",
            textTransform: "uppercase",
          }}
        >
          {subtitle}
        </p>
        <Button
          className="hero-cta"
          variant="secondary"
          size="large"
          onClick={() => (window.location.href = ctaLink)}
          style={{
            width: "280px",
            backgroundColor: COLORS.secondary,
            color: COLORS.primary,
            border: `2px solid ${COLORS.secondary}`,
          }}
        >
          {ctaText}
        </Button>
      </div>
    </section>
  );
};

export default Hero;
