"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { adminAuth, db } from "@/lib/firebase";

export default function AdminGuard({ children }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(adminAuth, async (user) => {
      if (!user) {
        window.location.replace("/admin/login");
        return;
      }

      try {
        const userSnapshot = await getDoc(doc(db, "users", user.uid));
        const role = userSnapshot.exists() ? userSnapshot.data().role : null;

        if (role !== "ADMIN") {
          await signOut(adminAuth);
          window.location.replace("/admin/login");
          return;
        }

        setStatus("authorized");
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("Unable to verify admin access:", error);
        }
        window.location.replace("/admin/login");
      }
    });

    return () => unsubscribe();
  }, []);

  if (status !== "authorized") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#ffffff",
          color: "#111111",
          fontFamily: "Times New Roman, serif",
        }}
      >
        Checking admin access...
      </div>
    );
  }

  return children;
}
