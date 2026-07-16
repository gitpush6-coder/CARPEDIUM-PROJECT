"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HiOutlineSquares2X2,
  HiOutlineClipboardDocumentList,
  HiOutlineShoppingBag,
  HiOutlineRectangleStack,
  HiOutlineArchiveBox,
  HiOutlineUsers,
  HiOutlinePhoto,
  HiOutlineTag,
  HiOutlineTicket,
  HiOutlineCog6Tooth,
  HiOutlineChartBar,
  HiOutlineSwatch,
  HiOutlineBuildingStorefront,
} from "react-icons/hi2";
import {
  HiOutlineLogout,
  HiOutlineUser,
} from "react-icons/hi";

import { signOut, onAuthStateChanged } from "firebase/auth";
import { adminAuth } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";

const IconComponents = {
  dashboard: HiOutlineSquares2X2,
  orders: HiOutlineClipboardDocumentList,
  products: HiOutlineShoppingBag,
  categories: HiOutlineRectangleStack,
  inventory: HiOutlineArchiveBox,
  customers: HiOutlineUsers,
  banners: HiOutlinePhoto,
  discounts: HiOutlineTag,
  coupons: HiOutlineTicket,
  settings: HiOutlineCog6Tooth,
  reports: HiOutlineChartBar,
  customPrinting: HiOutlineSwatch,
  brands: HiOutlineBuildingStorefront,
};

export default function Sidebar() {
  const { isMax900 } = useViewportFlags();
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);
  const [adminData, setAdminData] = useState({
    firstName: "Admin",
    lastName: "User",
    email: "admin@gmail.com",
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(adminAuth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setAdminData({
              firstName: userData.firstName || "Admin",
              lastName: userData.lastName || "User",
              email: userData.email || user.email,
            });
          }
        } catch (error) {
          console.error("Error fetching admin data:", error);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      // Give React time to update the UI
      await new Promise((resolve) => setTimeout(resolve, 300));

      await signOut(adminAuth);

      window.location.replace("/admin/login");
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Failed to logout.");
      setLoggingOut(false);
    }
  };

  const menuItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: "dashboard" },
    { name: "Orders", href: "/admin/orders", icon: "orders" },
    { name: "Products", href: "/admin/products", icon: "products" },
    { name: "Categories", href: "/admin/categories", icon: "categories" },
    { name: "Brands", href: "/admin/brands", icon: "brands" },
    { name: "Inventory", href: "/admin/inventory", icon: "inventory" },
    { name: "Customers", href: "/admin/customers", icon: "customers" },
    { name: "Banners", href: "/admin/banners", icon: "banners" },
    { name: "Discounts", href: "/admin/discounts", icon: "discounts" },
    { name: "Coupons", href: "/admin/coupons", icon: "coupons" },
    { name: "Custom Printing", href: "/admin/custom-printing", icon: "customPrinting" },
    { name: "Reports", href: "/admin/reports", icon: "reports" },
    { name: "Settings", href: "/admin/settings", icon: "settings" },
  ];

  return (
    <div
      style={{
        width: isMax900 ? "100%" : "100%",
        height: isMax900 ? "auto" : "100vh",
        background: "#ffffff",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Fixed Header */}
      <div
        style={{
          flexShrink: 0,
          height: isMax900 ? "auto" : "72px",
          display: "flex",
          alignItems: "center",
          padding: isMax900 ? "14px 16px" : "24px 24px",
          borderBottom: "1px solid #cccccc",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          {/* Logo */}
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              border: "none",
              background: "#000000",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              color: "#ffffff",
              fontSize: "18px",
              fontWeight: 600,
              fontFamily: "Times New Roman, serif",
            }}
          >
            C
          </div>

          {/* Brand */}
          <div>
            <h1
              style={{
                margin: 0,
                color: "#000000",
                fontSize: "18px",
                fontWeight: 400,
                lineHeight: "22px",
                letterSpacing: "0px",
                fontFamily: "Times New Roman, serif",
              }}
            >
              Carpe Diem Admin
            </h1>

            <p
              style={{
                margin: "2px 0 0",
                color: "#666666",
                fontSize: "11px",
                fontWeight: 500,
                lineHeight: "14px",
                letterSpacing: "1px",
                textTransform: "uppercase",
                fontFamily: "Times New Roman, serif",
              }}
            >
              Control Panel
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable Menu */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          display: isMax900 ? "flex" : undefined,
          gap: isMax900 ? "8px" : undefined,
          padding: isMax900 ? "10px 12px" : "12px 12px",
          overflowX: isMax900 ? "auto" : undefined,
          gap: isMax900 ? "8px" : undefined,
          padding: isMax900 ? "10px 12px" : "12px 12px",
          flex: 1,
          overflowX: isMax900 ? "auto" : undefined,
          overflowY: "auto",
        }}
      >
        {menuItems.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                flex: isMax900 ? "0 0 auto" : undefined,
                height: "40px",
                padding: isMax900 ? "0 14px" : "0 16px",
                marginBottom: isMax900 ? 0 : "4px",
                borderRadius: "10px",
                textDecoration: "none",
                color: active ? "#ffffff" : "#333333",
                background: active ? "#000000" : "transparent",
                border: active ? "none" : "1px solid transparent",
                transition: "all 0.2s ease",
                fontSize: "16px",
                fontWeight: active ? "600" : "500",
                fontFamily: "Times New Roman, serif",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "currentColor",
                }}
              >
                {IconComponents[item.icon] &&
                  React.createElement(IconComponents[item.icon], { size: 20 })
                }
              </div>
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Footer Card */}
      <div
        style={{
          display: isMax900 ? "none" : undefined,
          padding: "20px 12px",
          borderTop: "1px solid #cccccc",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #cccccc",
            borderRadius: "16px",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                background: "#000000",
                borderRadius: "10px",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: "18px",
                fontWeight: "600",
                fontFamily: "Times New Roman, serif",
                flexShrink: 0,
              }}
            >
              C
            </div>
            <div>
              <p
                style={{
                  margin: 0,
                  color: "#000000",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                {adminData.firstName} {adminData.lastName}
              </p>
              <p
                style={{
                  margin: 0,
                  color: "#666666",
                  fontSize: "12px",
                  marginTop: "2px",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                {adminData.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            style={{
              width: "100%",
              height: "40px",
              border: "1px solid #cccccc",
              borderRadius: "10px",
              background: "#ffffff",
              color: "#333333",
              cursor: loggingOut ? "not-allowed" : "pointer",
              fontWeight: "500",
              fontSize: "14px",
              fontFamily: "Times New Roman, serif",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              opacity: loggingOut ? 0.7 : 1,
            }}
          >
            <HiOutlineLogout style={{ fontSize: "18px" }} />
            <span>
              {loggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
