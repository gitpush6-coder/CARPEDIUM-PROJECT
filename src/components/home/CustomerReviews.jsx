"use client";

import { COLORS } from "@/constants/colors";

const CustomerReviews = ({ reviews = [], loading = false }) => {
  if (loading) {
    return (
      <section style={{ padding: "64px 48px" }}>
        <div style={{ textAlign: "center", color: COLORS.text.secondary }}>Loading reviews...</div>
      </section>
    );
  }

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section style={{ padding: "64px 48px", backgroundColor: COLORS.background.secondary }}>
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
          Customer Reviews
        </h2>
        
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "32px",
          }}
        >
          {reviews.map((review) => (
            <div
              key={review.id}
              style={{
                padding: "24px",
                backgroundColor: COLORS.background.primary,
                borderRadius: "8px",
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    backgroundColor: COLORS.background.secondary,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "18px",
                    fontWeight: "600",
                    color: COLORS.text.primary,
                  }}
                >
                  {review.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: "16px",
                      fontWeight: "500",
                      color: COLORS.text.primary,
                    }}
                  >
                    {review.name || "Anonymous"}
                  </div>
                  <div style={{ fontSize: "14px", color: COLORS.text.secondary }}>
                    {Array(5)
                      .fill(0)
                      .map((_, i) => (
                        <span key={i} style={{ color: i < review.rating ? "#FFD700" : COLORS.border }}>
                          ★
                        </span>
                      ))}
                  </div>
                </div>
              </div>
              
              <p
                style={{
                  fontSize: "14px",
                  color: COLORS.text.secondary,
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                {review.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
