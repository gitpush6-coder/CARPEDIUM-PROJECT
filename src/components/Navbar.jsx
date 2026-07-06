"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";

export default function Navbar() {
  const { isMax768 } = useViewportFlags();
  const [active, setActive] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(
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

            if (aCreatedAt && bCreatedAt) {
              return aCreatedAt - bCreatedAt;
            }

            return a.name.localeCompare(b.name);
          });

        setCategories(categoryItems);
      },
      (error) => console.error("Unable to load navbar categories:", error)
    );

    return unsubscribe;
  }, []);

  const navItems = categories.map((category) => ({
    label: category.name,
    href: `/products?category=${encodeURIComponent(category.slug || category.id)}`,
  }));

  return (
    <nav
      style={{
        width: "100%",
        backgroundColor: "#ffffff",
        borderTop: "1px solid #d7d7d7",
        borderBottom: "1px solid #d7d7d7",
      }}
    >
      <div
        style={{
          maxWidth: "1920px",
          marginLeft: "auto",
          marginRight: "auto",
          paddingLeft: isMax768 ? "16px" : "92px",
          paddingRight: isMax768 ? "16px" : "92px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: isMax768 ? "flex-start" : "center",
            alignItems: "center",
            height: "60px",
            gap: isMax768 ? "22px" : "30px",
            overflowX: isMax768 ? "auto" : undefined,
            whiteSpace: "nowrap",
          }}
        >
          {navItems.map((item, index) => (
            <Link
              key={`${item.label}-${item.href}`}
              href={item.href}
              style={{
                position: "relative",
                height: "100%",
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
              onMouseEnter={() =>
                setActive(index)
              }
              onMouseLeave={() =>
                setActive(null)
              }
            >
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: 400,
                  color: "#000000",
                  lineHeight: 1,
                }}
              >
                {item.label}
              </span>

              <div
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: 0,
                  height: "2px",
                  backgroundColor: "#000000",
                  transition: "all 300ms ease",
                  width: active === index ? "100%" : 0,
                }}
              />
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
