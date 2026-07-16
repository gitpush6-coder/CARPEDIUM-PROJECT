"use client";

import { useEffect, useState } from "react";
import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";
import { useRouter } from "next/navigation";

import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
} from "firebase/firestore";

export default function AccountDropdown() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,
        async (firebaseUser) => {
          if (firebaseUser) {
            try {
              const userDoc =
                await getDoc(
                  doc(
                    db,
                    "users",
                    firebaseUser.uid
                  )
                );

              if (
                userDoc.exists()
              ) {
                setUser(
                  userDoc.data()
                );
              } else {
                setUser({
                  uid: firebaseUser.uid,
                  email:
                    firebaseUser.email,
                });
              }
            } catch (error) {
              console.error(
                error
              );
            }
          } else {
            setUser(null);
          }
        }
      );

    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      if (!email.trim()) {
        alert("Please enter email");
        return;
      }

      if (!password.trim()) {
        alert("Please enter password");
        return;
      }

      setLoading(true);

      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

      const firebaseUser =
        userCredential.user;

      setUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName:
          firebaseUser.displayName,
      });

      setEmail("");
      setPassword("");

      router.push("/");
      window.location.reload();
    } catch (error) {
      console.error(error);

      if (
        error.code ===
        "auth/invalid-credential"
      ) {
        alert("Invalid email or password");
      } else {
        alert(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);

      localStorage.removeItem("user");

      setUser(null);

      // Use browser native navigation with page reload to show loading indicator
      window.location.href = "/";
    } catch (error) {
      console.error(error);
      alert("Logout failed");
    }
  };

  return (
    <div
      style={{
        position: "static",
        width: "400px",
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E5E5",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
      }}
    >
      {/* Outer border triangle */}
      <div
        style={{
          position: "absolute",
          top: "-9px",
          right: "32px",
          width: "0",
          height: "0",
          borderLeft: "9px solid transparent",
          borderRight: "9px solid transparent",
          borderBottom: "9px solid #E5E5E5",
          zIndex: 1,
        }}
      />

      {/* Inner white triangle */}
      <div
        style={{
          position: "absolute",
          top: "-7px",
          right: "32.6px",
          width: "0",
          height: "0",
          borderLeft: "8px solid transparent",
          borderRight: "8px solid transparent",
          borderBottom: "8px solid #FFFFFF",
          zIndex: 2,
        }}
      />

      {/* Content */}
      <div style={{ padding: "16px 30px" }}>
        {user ? (
          <>
            <h2
              style={{
                fontSize: "24px",
                fontWeight: "400",
                fontFamily: "'Times New Roman', serif",
                marginBottom: "12px",
                color: "#2F2F2F",
              }}
            >
              Hi {user.firstName || user.email}
            </h2>

            <div
              style={{
                height: "1px",
                backgroundColor: "#D7D7D7",
                marginBottom: "20px",
              }}
            />

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                marginBottom: "20px",
              }}
            >
              {[
                "My Orders",
                "Wish List",
                "Address Book",
                "Preferences",
                "Delivery",
                "Returns",
              ].map((item) => (
                <button
                  key={item}
                  style={{
                    background: "none",
                    border: "none",
                    textAlign: "left",
                    padding: "0",
                    cursor: "pointer",
                    fontSize: "18px",
                    color: "#7A7A7A",
                    fontFamily: "'Times New Roman', serif",
                  }}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              onClick={handleLogout}
              style={{
                width: "100%",
                height: "40px",
                border: "1px solid #2F2F2F",
                backgroundColor: "transparent",
                color: "#2F2F2F",
                fontSize: "16px",
                fontFamily: "'Times New Roman', serif",
                cursor: "pointer",
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            {/* Heading */}
            <h2
              style={{
                fontSize: "26px",
                fontWeight: "400",
                fontFamily: "'Times New Roman', serif",
                marginBottom: "4px",
              }}
            >
              My Account
            </h2>

            {/* Divider line */}
            <div
              style={{
                height: "1.2px",
                backgroundColor: "#c7c7c7",
                marginBottom: "20px",
              }}
            />

            {/* Email Address */}
            <div style={{ marginBottom: "12px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "16px",
                  fontWeight: "500",
                  fontFamily: "'Times New Roman', serif",
                  color: "#252525",
                  marginBottom: "2px",
                }}
              >
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  fontSize: "16px",
                  border: "1px solid #D9D9D9",
                  backgroundColor: "#FFFFFF",
                  fontFamily: "'Times New Roman', serif",
                  color: "#2F2F2F",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: "26px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "16px",
                  fontWeight: "500",
                  fontFamily: "'Times New Roman', serif",
                  color: "#252525",
                  marginBottom: "2px",
                }}
              >
                Password
              </label>

              <div style={{ position: "relative" }}>
                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(
                      e.target.value
                    )
                  }
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    fontSize: "16px",
                    border: "1px solid #D9D9D9",
                    backgroundColor: "#FFFFFF",
                    fontFamily: "'Times New Roman', serif",
                    color: "#2F2F2F",
                    boxSizing: "border-box",
                    paddingRight: "40px",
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
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform:
                      "translateY(-50%)",
                    backgroundColor:
                      "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "#666666",
                  }}
                >
                  {showPassword ? (
                    <HiOutlineEye />
                  ) : (
                    <HiOutlineEyeSlash />
                  )}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <button
              onClick={handleLogin}
              style={{
                width: "100%",
                padding: "8px",
                backgroundColor: "#000000",
                color: "#FFFFFF",
                fontSize: "16px",
                fontWeight: "600",
                border: "none",
                marginBottom: "14px",
                fontFamily:
                  "'Times New Roman', serif",
              }}
            >
              {loading
                ? "Signing In..."
                : "Sign In"
              }
            </button>

            <div
              style={{
                textAlign: "center",
                marginBottom: "14px",
              }}
            >
              <a
                href="/forgot-password"
                style={{
                  fontSize: "16px",
                  color: "#999999",
                  textDecoration: "underline",
                  fontFamily:
                    "'Times New Roman', serif",
                }}
              >
                Forgot Password?
              </a>
            </div>

            <div
              style={{
                height: "1.2px",
                backgroundColor: "#c7c7c7",
                marginBottom: "20px",
              }}
            />

            <div style={{ textAlign: "center" }}>
              <p
                style={{
                  fontSize: "16px",
                  color: "#2F2F2F",
                  fontFamily:
                    "'Times New Roman', serif",
                }}
              >
                Don&apos;t have an account?{" "}
                <button
                  onClick={() =>
                    router.push(
                      "/register"
                    )
                  }
                  style={{
                    color: "#999999",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "16px",
                    fontFamily:
                      "'Times New Roman', serif",
                    textDecoration:
                      "underline",
                    padding: "0",
                  }}
                >
                  Register now
                </button>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
