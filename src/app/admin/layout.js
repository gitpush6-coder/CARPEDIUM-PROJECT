"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/admin/Sidebar";
import AdminGuard from "@/components/admin/AdminGuard";
import Link from "next/link";
import { useViewportFlags } from "@/lib/useViewportFlags";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const { isMax900 } = useViewportFlags();

  // Login page doesn't need the admin layout wrapper
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <AdminGuard>
            <div
              style={{
                display: isMax900 ? "block" : "flex",
                minHeight: "100vh",
                background: "#ffffff",
              }}
            >
              {/* Sidebar */}
              <Sidebar />

              {/* Main Content Area */}
              <main
                style={{
                  flex: 1,
                  height: isMax900 ? "auto" : "100vh",
                  minHeight: isMax900 ? "100dvh" : undefined,
                  display: "flex",
                  flexDirection: "column",
                  overflow: isMax900 ? "visible" : "hidden",
                }}
              >
                {/* Common Header */}
                <div
                  style={{
                    position: isMax900 ? "static" : undefined,
                    height: "72px",
                    borderBottom: "1px solid #cccccc",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    padding: "0 24px",
                    flexShrink: 0,
                    background: "#ffffff",
                  }}
                >
                  <Link
                    href="/"
                    style={{
                      padding: "6px 20px",
                      borderRadius: "10px",
                      border: "1px solid #cccccc",
                      color: "#000000",
                      textDecoration: "none",
                      fontSize: "14px",
                      fontWeight: "500",
                      fontFamily: "Times New Roman, serif",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.borderColor = "#000000";
                      e.target.style.background = "#f5f5f5";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.borderColor = "#cccccc";
                      e.target.style.background = "transparent";
                    }}
                  >
                    View Site →
                  </Link>
                </div>

                {/* Contents */}
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                  }}
                >
                  {children}
                </div>
              </main>
            </div>
          </AdminGuard>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}