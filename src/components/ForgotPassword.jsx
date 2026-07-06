"use client";

import { useState } from "react";
import { auth } from "@/lib/firebase";
import { sendPasswordResetEmail } from "firebase/auth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    setEmail(e.target.value);
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccessMessage("Password reset link sent to your email. Please check your inbox.");
      setEmail("");
    } catch (error) {
      console.error(error);

      if (error.code === "auth/user-not-found") {
        setErrorMessage("No account found with this email address");
      } else if (error.code === "auth/invalid-email") {
        setErrorMessage("Please enter a valid email address");
      } else {
        setErrorMessage(error.message || "Failed to send reset link. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToSignIn = () => {
    window.location.href = "/login";
  };

  return (
    <div
      style={{
        width: "100%",
        backgroundColor: "#ffffff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "60px",
        paddingBottom: "60px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "500px", paddingLeft: "20px", paddingRight: "20px" }}>
        {/* Title */}
        <h1
          style={{
            fontSize: "26px",
            fontWeight: "500",
            fontFamily: "Times New Roman, serif",
            textAlign: "left",
            color: "#000000",
          }}
        >
          Reset password
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: "16px",
            fontWeight: "400",
            fontFamily: "Times New Roman, serif",
            textAlign: "left",
            marginBottom: "20px",
            color: "#000000",
            lineHeight: "1.6",
          }}
        >
          We will send you an email with a link to create a new password
        </p>

        <form onSubmit={handleSubmit}>
          {/* Success Message */}
          {successMessage && (
            <div
              style={{
                backgroundColor: "#e8f5e9",
                border: "1px solid #4caf50",
                color: "#2e7d32",
                padding: "12px 16px",
                marginBottom: "20px",
                fontSize: "13px",
                borderRadius: "2px",
              }}
            >
              {successMessage}
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div
              style={{
                backgroundColor: "#ffebee",
                border: "1px solid #f44336",
                color: "#c62828",
                padding: "12px 16px",
                marginBottom: "20px",
                fontSize: "13px",
                borderRadius: "2px",
              }}
            >
              {errorMessage}
            </div>
          )}

          {/* Email Field */}
          <div style={{ marginBottom: "30px" }}>
            <label
              style={{
                fontSize: "16px",
                fontWeight: "500",
                fontFamily: "Times New Roman, serif",
                color: "#000000",
                display: "block",
                marginBottom: "6px",
              }}
            >
              Email
            </label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={handleChange}
              style={{
                width: "100%",
                height: "40px",
                border: "1px solid #cccccc",
                backgroundColor: "#ffffff",
                padding: "10px 12px",
                fontSize: "16px",
                fontFamily: "Times New Roman, serif",
                boxSizing: "border-box",
                color: "#000000",
                marginBottom: "10px",
              }}
              required
              disabled={isLoading}
            />
          </div>

          {/* Send Reset Link Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: "100%",
              height: "40px",
              backgroundColor: "#000000",
              color: "#ffffff",
              border: "none",
              fontSize: "16px",
              fontWeight: "500",
              fontFamily: "Times New Roman, serif",
              marginBottom: "20px",
              cursor: isLoading ? "not-allowed" : "pointer",
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            {isLoading ? "Sending..." : "Send reset link"}
          </button>

          {/* Back to Sign In Link */}
          <div style={{ textAlign: "center" }}>
            <button
              type="button"
              onClick={handleBackToSignIn}
              style={{
                backgroundColor: "transparent",
                border: "none",
                fontSize: "16px",
                color: "#000000",
                fontFamily: "Times New Roman, serif",
                padding: "0",
              }}
            >
              Back to Sign in
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
