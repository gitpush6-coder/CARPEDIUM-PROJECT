"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { HiOutlineEye, HiOutlineEyeSlash, HiOutlineXMark } from "react-icons/hi2";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const initialRegisterForm = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  phone: "",
  address: "",
  city: "",
  pincode: "",
  newsletter: false,
};

export default function AuthPopup({ isOpen, onClose, onAuthenticated }) {
  const [mode, setMode] = useState("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signInForm, setSignInForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);

  useEffect(() => {
    if (!isOpen) return;

    const frameId = window.requestAnimationFrame(() => {
      setMode("signin");
      setShowPassword(false);
      setLoading(false);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [isOpen]);

  if (!isOpen || typeof document === "undefined") return null;

  const handleSignIn = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        signInForm.email,
        signInForm.password
      );

      onAuthenticated?.(userCredential.user);
      onClose();
    } catch (error) {
      console.error(error);
      alert(error.code === "auth/invalid-credential" ? "Invalid email or password" : error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        registerForm.email,
        registerForm.password
      );
      const firebaseUser = userCredential.user;
      const displayName = `${registerForm.firstName} ${registerForm.lastName}`.trim();

      if (displayName) {
        await updateProfile(firebaseUser, { displayName });
      }

      await setDoc(doc(db, "users", firebaseUser.uid), {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        firstName: registerForm.firstName,
        lastName: registerForm.lastName,
        phone: registerForm.phone,
        address: registerForm.address,
        city: registerForm.city,
        pincode: registerForm.pincode,
        newsletter: registerForm.newsletter,
        role: "USER",
        createdAt: serverTimestamp(),
      });

      onAuthenticated?.(firebaseUser);
      onClose();
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    height: "48px",
    border: "1px solid #cfcfcf",
    backgroundColor: "#ffffff",
    color: "#111111",
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: "16px",
    padding: "10px 12px",
  };

  const labelStyle = {
    display: "block",
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: "18px",
    marginBottom: "8px",
  };

  const modal = (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100000,
        backgroundColor: "rgba(0, 0, 0, 0.68)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "22px",
      }}
    >
      <div
        style={{
          width: "min(520px, 100%)",
          maxHeight: "calc(100dvh - 44px)",
          overflowY: "auto",
          backgroundColor: "#ffffff",
          color: "#111111",
        }}
      >
        <div
          style={{
            height: "74px",
            borderBottom: "1px solid #d8d8d8",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            padding: "0 30px",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{ border: "none", background: "transparent", color: "#111111" }}
          >
            <HiOutlineXMark size={30} />
          </button>
        </div>

        {mode === "signin" ? (
          <form onSubmit={handleSignIn} style={{ padding: "58px 40px 80px" }}>
            <h2
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "34px",
                fontWeight: 400,
                marginBottom: "32px",
              }}
            >
              Sign in
            </h2>

            <div style={{ marginBottom: "28px" }}>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                value={signInForm.email}
                onChange={(event) =>
                  setSignInForm((prev) => ({ ...prev, email: event.target.value }))
                }
                style={inputStyle}
                required
              />
            </div>

            <div style={{ marginBottom: "28px" }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={signInForm.password}
                  onChange={(event) =>
                    setSignInForm((prev) => ({ ...prev, password: event.target.value }))
                  }
                  style={{ ...inputStyle, paddingRight: "46px" }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    border: "none",
                    background: "transparent",
                    color: "#111111",
                  }}
                >
                  {showPassword ? <HiOutlineEyeSlash size={22} /> : <HiOutlineEye size={22} />}
                </button>
              </div>
            </div>

            <button
              type="button"
              style={{
                border: "none",
                background: "transparent",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "18px",
                marginBottom: "40px",
              }}
            >
              Forgot your password?
            </button>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                height: "60px",
                backgroundColor: "#111111",
                color: "#ffffff",
                border: "none",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "18px",
                fontWeight: 700,
                marginBottom: "60px",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            <div style={{ borderTop: "1px solid #e1e1e1", paddingTop: "34px", textAlign: "center" }}>
              <p
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "24px",
                  marginBottom: "30px",
                }}
              >
                Don&apos;t have an account?
              </p>
              <button
                type="button"
                onClick={() => setMode("register")}
                style={{
                  width: "100%",
                  height: "58px",
                  border: "1px solid #111111",
                  backgroundColor: "#ffffff",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "18px",
                }}
              >
                Create Account
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} style={{ padding: "24px 34px 32px" }}>
            <h2 style={{ fontSize: "28px", fontWeight: 400, textAlign: "center", marginBottom: "28px" }}>
              Register
            </h2>

            {[
              ["email", "Email", "email"],
              ["password", "Password", showPassword ? "text" : "password"],
              ["phone", "Phone", "tel"],
              ["address", "Address", "text"],
            ].map(([name, label, type]) => (
              <div key={name} style={{ marginBottom: "18px" }}>
                <label style={{ display: "block", fontSize: "13px", marginBottom: "7px" }}>{label}</label>
                <input
                  type={type}
                  value={registerForm[name]}
                  onChange={(event) =>
                    setRegisterForm((prev) => ({ ...prev, [name]: event.target.value }))
                  }
                  style={{ ...inputStyle, height: "34px", fontSize: "13px" }}
                  required
                />
              </div>
            ))}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "18px" }}>
              {[
                ["firstName", "First name"],
                ["lastName", "Last name"],
              ].map(([name, label]) => (
                <div key={name}>
                  <label style={{ display: "block", fontSize: "13px", marginBottom: "7px" }}>{label}</label>
                  <input
                    type="text"
                    value={registerForm[name]}
                    onChange={(event) =>
                      setRegisterForm((prev) => ({ ...prev, [name]: event.target.value }))
                    }
                    style={{ ...inputStyle, height: "34px", fontSize: "13px" }}
                    required
                  />
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "22px" }}>
              {[
                ["city", "City"],
                ["pincode", "Pincode"],
              ].map(([name, label]) => (
                <div key={name}>
                  <label style={{ display: "block", fontSize: "13px", marginBottom: "7px" }}>{label}</label>
                  <input
                    type="text"
                    value={registerForm[name]}
                    onChange={(event) =>
                      setRegisterForm((prev) => ({ ...prev, [name]: event.target.value }))
                    }
                    style={{ ...inputStyle, height: "34px", fontSize: "13px" }}
                    required
                  />
                </div>
              ))}
            </div>

            <label style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "12px", lineHeight: 1.45, marginBottom: "24px" }}>
              <input
                type="checkbox"
                checked={registerForm.newsletter}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, newsletter: event.target.checked }))
                }
                style={{ marginTop: "2px" }}
              />
              <span>
                Sign up to receive exclusive MR PORTER and other LuxExperience B.V. brands content,
                plus 10% off your next order on MR PORTER.
              </span>
            </label>

            <p style={{ fontSize: "11px", color: "#555555", lineHeight: 1.55, marginBottom: "22px" }}>
              By clicking &quot;Create Account&quot; you agree to join our Rewards Programme and
              register for an account to use additional services available on the website.
            </p>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                height: "40px",
                backgroundColor: "#000000",
                color: "#ffffff",
                border: "none",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontWeight: 700,
                marginBottom: "26px",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

            <div style={{ borderTop: "1px solid #dddddd", paddingTop: "22px", textAlign: "center" }}>
              <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "20px", marginBottom: "14px" }}>
                Already have an account
              </p>
              <button
                type="button"
                onClick={() => setMode("signin")}
                style={{
                  width: "100%",
                  height: "40px",
                  backgroundColor: "#ffffff",
                  border: "1px solid #111111",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "16px",
                }}
              >
                Sign In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
