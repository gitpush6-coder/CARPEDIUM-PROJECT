"use client";

import { memo, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  HiOutlineHeart,
  HiOutlineMagnifyingGlass,
  HiOutlineShoppingBag,
  HiOutlineUser,
} from "react-icons/hi2";
import { createPortal } from "react-dom";
import SearchModal from "@/components/shared/SearchModal";
import { useViewportFlags } from "@/lib/useViewportFlags";

const promoMessages = [
  "Guess what's just landed? Discover the latest arrivals now",
  "Premium menswear for every occasion - Shop Carpe Diem",
  "Summer essentials curated for Carpe Diem",
];

const navItems = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/products" },
  { label: "Custom Printing", href: "/custom-printing" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

function Header() {
  const { isMax768, isMax480 } = useViewportFlags();

  const [promoIndex, setPromoIndex] = useState(0);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [hoveredNavItem, setHoveredNavItem] = useState(null);
  const [hoveredIcon, setHoveredIcon] = useState(null);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && isSearchModalOpen) {
        setIsSearchModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isSearchModalOpen]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPromoIndex((prev) => (prev + 1) % promoMessages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header
      style={{
        width: "100%",
        backgroundColor: "#ffffff",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        boxShadow: "0 4px 12px -6px rgba(0, 0, 0, 0.2), 0 1px 3px rgba(0, 0, 0, 0.06)",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "30px",
          backgroundColor: "#CBCBCB",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "14px",
          padding: "0 16px",
          boxSizing: "border-box",
          textAlign: "center",
          position: "relative",
        }}
      >
        <span style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          {promoMessages[promoIndex]}
        </span>
      </div>

      <div style={{ width: "100%", display: "flex", justifyContent: "center", borderBottom: "1px solid #e0e0e0" }}>
        <div
          style={{
            maxWidth: "1480px",
            width: "100%",
            paddingLeft: isMax480 ? "12px" : isMax768 ? "16px" : "24px",
            paddingRight: isMax480 ? "12px" : isMax768 ? "16px" : "24px",
            paddingTop: isMax480 ? "8px" : "12px",
            paddingBottom: isMax480 ? "8px" : "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: isMax768 ? "16px" : "24px",
            flexWrap: isMax768 ? "wrap" : "nowrap",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            <Link
              href="/"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                textDecoration: "none",
                color: "#000000",
              }}
            >
              <Image
                src="/images/image.png"
                alt="Carpe Diem"
                width={isMax480 ? 38 : 50}
                height={isMax480 ? 38 : 50}
                style={{
                  width: isMax480 ? "38px" : "50px",
                  height: isMax480 ? "38px" : "50px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "1px solid #d7d7d7",
                }}
              />
              <span
                style={{
                  fontSize: isMax480 ? "18px" : "24px",
                  fontWeight: 600,
                  fontFamily: "Times New Roman, serif",
                  letterSpacing: isMax480 ? "1.2px" : "2px",
                }}
              >
                CARPE DIEM
              </span>
            </Link>
          </div>

          <nav
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: isMax480 ? "10px" : "20px",
              flexWrap: "wrap",
              flex: 1,
              minWidth: 0,
              marginLeft: "auto",
              marginRight: "auto",
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
            }}
          >
            {navItems.map((item) => {
              const isHovered = hoveredNavItem === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredNavItem(item.href)}
                  onMouseLeave={() => setHoveredNavItem(null)}
                  style={{
                    position: "relative",
                    fontSize: "15px",
                    color: "#111111",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    fontWeight: 500,
                    // paddingBottom: "4px",
                  }}
                >
                  {item.label}
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      bottom: 0,
                      height: "2px",
                      width: isHovered ? "100%" : "0%",
                      backgroundColor: "#000000",
                      transition: "width 180ms ease",
                    }}
                  />
                </Link>
              );
            })}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              aria-label="Search"
              onMouseEnter={() => setHoveredIcon("search")}
              onMouseLeave={() => setHoveredIcon(null)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                border: "1px solid #e0e0e0",
                background: hoveredIcon === "search" ? "#111111" : "#ffffff",
                color: hoveredIcon === "search" ? "#ffffff" : "#111111",
                cursor: "pointer",
                transition: "all 180ms ease",
              }}
            >
              <HiOutlineMagnifyingGlass style={{ fontSize: "18px" }} />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              onMouseEnter={() => setHoveredIcon("wishlist")}
              onMouseLeave={() => setHoveredIcon(null)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                border: "1px solid #e0e0e0",
                background: hoveredIcon === "wishlist" ? "#111111" : "#ffffff",
                color: hoveredIcon === "wishlist" ? "#ffffff" : "#111111",
                textDecoration: "none",
                transition: "all 180ms ease",
              }}
            >
              <HiOutlineHeart style={{ fontSize: "18px" }} />
            </Link>

            <Link
              href="/shopping-bag"
              aria-label="Cart"
              onMouseEnter={() => setHoveredIcon("cart")}
              onMouseLeave={() => setHoveredIcon(null)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                border: "1px solid #e0e0e0",
                background: hoveredIcon === "cart" ? "#111111" : "#ffffff",
                color: hoveredIcon === "cart" ? "#ffffff" : "#111111",
                textDecoration: "none",
                transition: "all 180ms ease",
              }}
            >
              <HiOutlineShoppingBag style={{ fontSize: "18px" }} />
            </Link>

            <Link
              href="/login"
              aria-label="Profile"
              onMouseEnter={() => setHoveredIcon("profile")}
              onMouseLeave={() => setHoveredIcon(null)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                border: "1px solid #e0e0e0",
                background: hoveredIcon === "profile" ? "#111111" : "#ffffff",
                color: hoveredIcon === "profile" ? "#ffffff" : "#111111",
                textDecoration: "none",
                transition: "all 180ms ease",
              }}
            >
              <HiOutlineUser style={{ fontSize: "18px" }} />
            </Link>
          </div>
        </div>
      </div>

      {typeof document !== "undefined" &&
        isSearchModalOpen &&
        createPortal(
          <SearchModal
            isOpen={isSearchModalOpen}
            onClose={() => setIsSearchModalOpen(false)}
          />,
          document.body
        )}
    </header>
  );
}

export default memo(Header);
