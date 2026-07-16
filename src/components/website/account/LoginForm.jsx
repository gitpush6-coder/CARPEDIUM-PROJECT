"use client";

import { useState } from "react";
import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";
import { auth } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
} from "firebase/auth";

export default function LoginForm() {

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [passwordVisible, setPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );

      localStorage.setItem(
        "user",
        JSON.stringify({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName:
            userCredential.user.displayName,
        })
      );
      window.location.href = "/";
      
    } catch (error) {
      console.error(error);
      setIsLoading(false);

      if (
        error.code ===
        "auth/invalid-credential"
      ) {
        alert("Invalid email or password");
      } else {
        alert(error.message);
      }
    }
  };

  const handleCreateAccount = () => {
    // Use browser native navigation for registration flow
    window.location.href = "/register";
  };

  return (
    <div style={{ width: "100%", backgroundColor: "#ffffff", display: "flex", flexDirection: "column", alignItems: "center", minHeight: "500px", paddingTop: "40px", paddingBottom: "60px" }}>
      <div style={{ width: "100%", maxWidth: "600px", paddingLeft: "20px", paddingRight: "20px" }}>

        {/* Title */}
        <h1 style={{ fontSize: "28px", fontWeight: "400", textAlign: "center", marginBottom: "40px", color: "#333333" }}>
          Sign in
        </h1>

        <form onSubmit={handleSubmit}>
          {/* Email Field */}
          <div style={{ marginBottom: "30px" }}>
            <label style={{ fontSize: "13px", fontWeight: "500", color: "#333333", display: "block", marginBottom: "8px" }}>
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={{
                width: "100%",
                height: "40px",
                border: "1px solid #cccccc",
                backgroundColor: "#ffffff",
                padding: "10px 12px",
                fontSize: "13px",
                fontFamily: "inherit",
                boxSizing: "border-box",
                color: "#333333",
              }}
              required
            />
          </div>

          {/* Password Field */}
          <div style={{ marginBottom: "30px" }}>
            <label style={{ fontSize: "13px", fontWeight: "500", color: "#333333", display: "block", marginBottom: "8px" }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={passwordVisible ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                style={{
                  width: "100%",
                  height: "40px",
                  border: "1px solid #cccccc",
                  backgroundColor: "#ffffff",
                  padding: "10px 12px",
                  fontSize: "13px",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  color: "#333333",
                }}
                required
              />
              <button
                type="button"
                onClick={() => setPasswordVisible(!passwordVisible)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {passwordVisible ? (
                  <HiOutlineEye size={20} color="#666666" />
                ) : (
                  <HiOutlineEyeSlash size={20} color="#666666" />
                )}
              </button>
            </div>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            style={{
              width: "100%",
              height: "40px",
              backgroundColor: "#000000",
              color: "#ffffff",
              border: "none",
              fontSize: "15px",
              fontWeight: "500",
              fontFamily: "Times New Roman, serif",
              marginBottom: "20px",
            }}
          >
            Sign In
          </button>

          {/* Forgot Password Link */}
          <div style={{ marginBottom: "20px", textAlign: "center" }}>
            <a
              href="/forgot-password"
              style={{ fontSize: "16px", color: "#333333", fontFamily: "Times New Roman, serif" }}
            >
              Forgot your password?
            </a>
          </div>

          {/* Divider */}
          <div style={{ borderTop: "1px solid #dddddd", marginBottom: "30px" }} />

          {/* Create Account Section */}
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "20px", color: "#333333", marginBottom: "12px", fontFamily: "Times New Roman, serif" }}>
              Don&apos;t have an account?
            </p>
            <button
              type="button"
              onClick={handleCreateAccount}
              style={{
                width: "100%",
                height: "40px",
                backgroundColor: "transparent",
                border: "1px solid #333333",
                fontSize: "16px",
                fontWeight: "500",
                fontFamily: "Times New Roman, serif",
                color: "#333333",
              }}
            >
              Create Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
