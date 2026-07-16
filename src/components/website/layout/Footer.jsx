"use client";

import { useViewportFlags } from "@/lib/useViewportFlags";

export default function Footer() {
  const { isMax1024, isMax768, isMax480 } = useViewportFlags();
  const customerCare = [
    "Contact Us",
    "Delivery",
    "Exchanges & Returns",
    "Need Help",
    "FAQs",
  ];

  const company = [
    "About Us",
    "Our Story",
    "Careers",
    "Privacy Policy",
    "Terms & Conditions",
  ];

  return (
    <footer style={{ width: "100%", backgroundColor: "#f5f5f5", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          width: isMax480
            ? "calc(100% - 24px)"
            : isMax768
              ? "calc(100% - 32px)"
              : isMax1024
                ? "calc(100% - 48px)"
                : "calc(100% - 150px)",
          maxWidth: "1720px",
        }}
      >

        {/* Top Spacing */}
        <div style={{ height: "34px" }} />

        {/* Top Section - Newsletter & Help */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMax768
              ? "1fr"
              : isMax1024
                ? "1fr 1fr"
                : "1fr 330px",
            gap: isMax768 ? "28px" : isMax1024 ? "40px" : "160px",
          }}
        >

          {/* Newsletter Section */}
          <div>
            {/* <p style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.7px", margin: "0" }}>
              ENJOY 10% OFF YOUR FIRST ORDER ON MR PORTER
            </p>

            <div style={{ height: "10px" }} />

            <p style={{ fontSize: "12px", color: "#666666", lineHeight: "1.45", maxWidth: "420px", margin: "0" }}>
              Claim your exclusive MR PORTER discount code when you
              subscribe to MR PORTER and other LuxExperience B.V.
              brands content. T&Cs and exclusions apply.
            </p>

            <div style={{ height: "8px" }} />

            <p style={{ fontSize: "12px", color: "#666666", textDecoration: "underline", margin: "0", cursor: "pointer" }}>
              What will I receive?
            </p>

            <div style={{ height: "14px" }} /> */}

            <p style={{ fontSize: "12px", color: "#333333", margin: "0" }}>
              Email Address
            </p>

            <div style={{ height: "6px" }} />

            <div
              style={{
                display: "flex",
                flexDirection: isMax768 ? "column" : "row",
                gap: "6px",
              }}
            >
              <input
                type="email"
                placeholder="your@address.com"
                style={{
                  width: isMax768 ? "100%" : "350px",
                  height: "36px",
                  border: "1px solid #999999",
                  backgroundColor: "#ffffff",
                  padding: "8px 12px",
                  fontSize: "13px",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  color: "#666666"
                }}
              />
              <button
                style={{
                  width: isMax768 ? "100%" : "80px",
                  height: "36px",
                  border: "1px solid #000000",
                  backgroundColor: "#ffffff",
                  fontSize: "11px",
                  fontWeight: "500",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  color: "#000000",
                  textTransform: "capitalize"
                }}
              >
                Sign Up
              </button>
            </div>

            <div style={{ height: "24px" }} />

            <div style={{ display: "flex", gap: "18px" }}>
              <a href="#instagram" style={{ fontSize: "18px", textDecoration: "none", display: "flex", alignItems: "center" }}>📷</a>
              <a href="#youtube" style={{ fontSize: "18px", textDecoration: "none", display: "flex", alignItems: "center" }}>▶️</a>
              <a href="#tiktok" style={{ fontSize: "18px", textDecoration: "none", display: "flex", alignItems: "center" }}>🎵</a>
            </div>
          </div>

          {/* App & Payments Column */}
          <div>
            <p style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px", margin: "0" }}>
                GET THE CARPE DIEM APP
            </p>

            <div style={{ height: "12px" }} />

            <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
              <div style={{
                width: "90px",
                height: "90px",
                border: "1px solid #999999",
                backgroundColor: "#ffffff",
                flexShrink: 0,
                backgroundImage: "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 90 90%22%3E%3Crect fill=%22white%22 width=%2290%22 height=%2290%22/%3E%3C/svg%3E)"
              }} />
              <p style={{
                fontSize: "10px",
                color: "#666666",
                lineHeight: "1.45",
                margin: "0",
                paddingTop: "2px"
              }}>
                Scan the QR code with your iOS or Android smartphone to download the app
              </p>
            </div>
          </div>
        </div>

        {/* Spacing */}
        <div style={{ height: "30px" }} />

        {/* Divider */}
        <div style={{ borderTop: "1px solid #dddddd" }} />

        {/* Spacing */}
        <div style={{ height: "22px" }} />

        {/* Middle Section - Links Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMax768
              ? "1fr"
              : isMax1024
                ? "1fr 1fr"
                : "1.5fr 1.5fr 1.2fr",
            gap: isMax768 ? "28px" : isMax1024 ? "40px" : "110px",
          }}
        >

          {/* Customer Care Column */}
          <div>
            <p style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px", margin: "0" }}>
              CUSTOMER CARE
            </p>

            <div style={{ height: "12px" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {customerCare.map((item) => (
                <a
                  key={item}
                  href="#"
                  style={{
                    fontSize: "12px",
                    color: "#666666",
                    textDecoration: "none",
                    margin: "0"
                  }}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>

          {/* About Us Column */}
          <div>
            <p style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px", margin: "0" }}>
              Company
            </p>

            <div style={{ height: "12px" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {company.map((item) => (
                <a
                  key={item}
                  href="#"
                  style={{
                    fontSize: "12px",
                    color: "#666666",
                    textDecoration: "none",
                    margin: "0"
                  }}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px", margin: "0" }}>
              CARPE DIEM ACCEPTS
            </p>

            <div style={{ height: "10px" }} />

            <div style={{ display: "flex", gap: "8px", alignItems: "start", flexDirection: "column", flexWrap: "wrap" }}>
              
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <div style={{ width: "40px", height: "24px", backgroundColor: "#EB001B", borderRadius: "4px" }} />
                <p style={{ fontSize: "14px", color: "#666666", lineHeight: "1.45" }}> Mastercard </p>
              </div>

              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <div style={{ width: "40px", height: "24px", backgroundColor: "#1434CB", borderRadius: "4px" }} />
                <p style={{ fontSize: "14px", color: "#666666", lineHeight: "1.45" }}> Visa </p>
              </div>

              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <div style={{ width: "40px", height: "24px", backgroundColor: "#00acb2", borderRadius: "4px" }} />
                <p style={{ fontSize: "14px", color: "#666666", lineHeight: "1.45" }}> UPI </p>
              </div>

            </div>
          </div>
        </div>

        <div style={{ height: "18px" }} />

        {/* Divider */}
        <div style={{ borderTop: "1px solid #dddddd" }} />

        {/* Copyright Section */}
        <div style={{ textAlign: "center", fontSize: "12px", fontWeight: "500", color: "#666666", margin: "22px 22px" }}>
          © 2026 CARPE DIEM. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
