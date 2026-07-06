"use client";

import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { adminAuth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const handleAdminLogin = async () => {
    try {
      setLoading(true);

      const userCredential =
        await signInWithEmailAndPassword(
          adminAuth,
          email,
          password
        );

      const uid = userCredential.user.uid;

      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        alert("User profile not found.");
        return;
      }

      const userData = userSnap.data();

      if (userData.role !== "ADMIN") {
        await signOut(adminAuth);
        alert("Access denied. Admins only.");
        return;
      }

      window.location.replace("/admin/dashboard");
    } catch (error) {
      console.error(error);
      alert("Invalid admin credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#ffffff",
      }}
    >
      <div
        style={{
          width: "600px",
          borderRadius: "20px",
          border: "2px solid #000000",
          backgroundColor: "#ffffff",
          padding: "34px",
          paddingBottom: "20px",
        }}
      >
        {/* header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "50px",
              height: "50px",
              borderRadius: "9999px",
              border: "2px solid #000000",
              backgroundColor: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#000000",
              fontSize: "24px",
              fontWeight: "400",
              fontFamily: "Times New Roman, serif",
            }}
          >
            C
          </div>

          <div>
            <h1
              style={{
                color: "#000000",
                fontSize: "24px",
                fontWeight: "600",
                lineHeight: "1",
                fontFamily: "Times New Roman, serif",
              }}
            >
              Admin Login
            </h1>

            <p style={{ height: "4px" }} />

            <p
              style={{
                color: "#000000",
                fontSize: "14px",
                lineHeight: "1",
                marginTop: "8px",
              }}
            >
              Carpe Diem Admin Panel
            </p>
          </div>
        </div>

        <p style={{ height: "30px" }} />

        {/* email */}
        <label
          style={{
            display: "block",
            color: "#000000",
            fontSize: "14px",
            fontWeight: "500",
            textTransform: "uppercase",
            marginBottom: "12px",
          }}
        >
          Email
        </label>

        <p style={{ height: "4px" }} />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: "50px",
            borderRadius: "8px",
            border: emailFocused ? "1px solid #000000" : "1px solid #cccccc",
            backgroundColor: "#ffffff",
            paddingLeft: "16px",
            paddingRight: "16px",
          }}
        >
          <Mail
            size={18}
            style={{
              color: "#2e2e2e",
              marginRight: "16px",
              flexShrink: 0,
            }}
          />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@carpediem.com"
            onFocus={() => setEmailFocused(true)}
            onBlur={() => setEmailFocused(false)}
            style={{
              width: "100%",
              paddingLeft: "0",
              paddingRight: "0",
              marginBottom: "0",
              border: "none",
              outline: "none",
              background: "transparent",
              color: "#333333",
              fontSize: "16px",
            }}
          />
        </div>

        <div style={{ height: "34px" }} />

        {/* password */}
        <label
          style={{
            display: "block",
            color: "#000000",
            fontSize: "14px",
            fontWeight: "500",
            textTransform: "uppercase",
            marginBottom: "12px",
          }}
        >
          Password
        </label>

        <p style={{ height: "4px" }} />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: "50px",
            borderRadius: "8px",
            border: passwordFocused ? "1px solid #000000" : "1px solid #cccccc",
            backgroundColor: "#ffffff",
            paddingLeft: "16px",
            paddingRight: "16px",
          }}
        >
          <Lock
            size={18}
            style={{
              color: "#2e2e2e",
              marginRight: "16px",
              flexShrink: 0,
            }}
          />

          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
            style={{
              width: "100%",
              paddingLeft: "0",
              paddingRight: "0",
              marginBottom: "0",
              border: "none",
              outline: "none",
              background: "transparent",
              color: "#333333",
              fontSize: "16px",
            }}
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword(
                !showPassword
              )
            }
            style={{
              marginLeft: "16px",
              color: "#666666",
              flexShrink: 0,
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {showPassword ? (
              <Eye size={22} />
            ) : (
              <EyeOff size={22} />
            )}
          </button>
        </div>

        <p style={{ height: "50px" }} />

        {/* button */}
        <button
          onClick={handleAdminLogin}
          disabled={loading}
          style={{
            width: "100%",
            height: "46px",
            borderRadius: "10px",
            background: "#000000",
            color: "#ffffff",
            fontSize: "16px",
            fontWeight: "500",
            fontFamily: "Times New Roman, serif",
            border: "none",
            cursor: "pointer",
            marginBottom: "20px",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Logging in..." : "Login to Admin"}
        </button>

        <p style={{ height: "10px" }} />

        <p
          style={{
            textAlign: "center",
            color: "#333333",
            fontSize: "14px",
            fontFamily: "Times New Roman, serif",
          }}
        >
          Secure access to Carpe Diem dashboard
        </p>
      </div>
    </main>
  );
}