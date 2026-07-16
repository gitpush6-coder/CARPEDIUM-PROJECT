"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import Sidebar from "@/components/admin/layout/Sidebar";
import { adminAuth } from "@/lib/firebase";
import { db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";
import { HiOutlineArrowRight } from "react-icons/hi2";

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isMax900 } = useViewportFlags();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(adminAuth, async (firebaseUser) => {
      if (pathname === "/admin/login") {
        setIsChecking(false);
        setIsAuthorized(true);
        return;
      }

      if (!firebaseUser) {
        router.replace("/admin/login");
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        const userData = userDoc.exists() ? userDoc.data() : {};

        if (userData.role !== "ADMIN") {
          router.replace("/admin/login");
          return;
        }

        setIsAuthorized(true);
      } catch (error) {
        router.replace("/admin/login");
      } finally {
        setIsChecking(false);
      }
    });

    return () => unsubscribe();
  }, [router, pathname]);

  if (pathname === "/admin/login") {
    return children;
  }

  if (isChecking) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Times New Roman, serif" }}>
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              border: "3px solid #e5e5e5",
              borderTop: "3px solid #000000",
              borderRadius: "50%",
              animation: "admin-spin 0.8s linear infinite",
              margin: "0 auto 16px",
            }}
          />
          <p style={{ color: "#666666" }}>Verifying access...</p>
        </div>
        <style>{`@keyframes admin-spin { to { transform: rotate(360deg); } }`}</style>
      </main>
    );
  }

  if (!isAuthorized) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Times New Roman, serif" }}>
        <div style={{ textAlign: "center" }}>
          <p>Redirecting to login...</p>
        </div>
      </main>
    );
  }

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "Times New Roman, serif", overflow: "hidden" }}>
      {/* Sidebar — width determined by content, never scrolls as a whole */}
      <aside
        style={{
          flexShrink: 0,
          background: "#ffffff",
          borderRight: "1px solid #e5e5e5",
          overflowY: "auto",
        }}
      >
        <Sidebar />
      </aside>

      {/* Right area — fills remaining space */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        {/* Header — height determined by content, sticks to top */}
        <header
          style={{
            flexShrink: 0,
            height: "72px",
            background: "#ffffff",
            borderBottom: "1px solid #e5e5e5",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            padding: "24px 24px",
            boxSizing: "border-box",
          }}
        >
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "#000000",
              textDecoration: "none",
              fontSize: "13px",
              fontWeight: "500",
              padding: "8px 14px",
              borderRadius: "6px",
              border: "1px solid #e5e5e5",
              background: "#ffffff",
              cursor: "pointer",
            }}
          >
            View site
            <HiOutlineArrowRight style={{ fontSize: "15px" }} />
          </Link>
        </header>

        {/* Page body — only this scrolls */}
        <main
          style={{
            flex: 1,
            overflowY: "auto",
            background: "#ffffff",
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}