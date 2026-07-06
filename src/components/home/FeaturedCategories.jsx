"use client";

import { COLORS } from "@/constants/colors";
import Link from "next/link";
import Image from "next/image";

const FeaturedCategories = ({ categories = [], loading = false }) => {
  if (loading) {
    return (
      <section style={{ padding: "64px 48px" }}>
        <div style={{ textAlign: "center", color: COLORS.text.secondary }}>Loading categories...</div>
      </section>
    );
  }

  if (categories.length === 0) {
    return null;
  }

  return (
    <section style={{ padding: "64px 48px" }}>
      <div className="site-shell">
        <h2
          style={{
            fontSize: "32px",
            fontWeight: "600",
            color: COLORS.text.primary,
            margin: "0 0 48px 0",
            textAlign: "center",
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
        >
          Featured Categories
        </h2>
        
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "32px",
          }}
        >
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              style={{ textDecoration: "none" }}
            >
              <div
                style={{
                  position: "relative",
                  aspectRatio: "1",
                  borderRadius: "8px",
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "transform 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.02)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      backgroundColor: COLORS.background.secondary,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span style={{ color: COLORS.text.secondary, fontSize: "14px" }}>No Image</span>
                  </div>
                )}
                
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: "24px",
                    background: "linear-gradient(transparent, rgba(0,0,0,0.7))",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "20px",
                      fontWeight: "600",
                      color: COLORS.secondary,
                      margin: 0,
                      fontFamily: "Georgia, 'Times New Roman', serif",
                    }}
                  >
                    {category.name}
                  </h3>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedCategories;
