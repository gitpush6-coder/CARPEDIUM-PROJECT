"use client";

import { useState } from "react";
import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import {
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useViewportFlags } from "@/lib/useViewportFlags";

export default function RegisterForm() {
  const { isMax768 } = useViewportFlags();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    newsletter: false,
  });

  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Validation for phone (exactly 10 digits)
    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "");
      if (digitsOnly.length > 10) {
        setErrors((prev) => ({
          ...prev,
          phone: "Phone number must be exactly 10 digits",
        }));
        setFormData((prev) => ({
          ...prev,
          phone: digitsOnly.slice(0, 10),
        }));
        return;
      }
      if (value && !/^\d*$/.test(value)) {
        setErrors((prev) => ({
          ...prev,
          phone: "Only numbers allowed",
        }));
        return;
      } else if (digitsOnly.length > 0 && digitsOnly.length < 10) {
        setErrors((prev) => ({
          ...prev,
          phone: `${10 - digitsOnly.length} more digits required`,
        }));
      } else if (digitsOnly.length === 10) {
        setErrors((prev) => ({
          ...prev,
          phone: "",
        }));
      }
    }
    
    // Validation for pincode (exactly 6 digits)
    if (name === "pincode") {
      const digitsOnly = value.replace(/\D/g, "");
      if (digitsOnly.length > 6) {
        setErrors((prev) => ({
          ...prev,
          pincode: "Pincode must be exactly 6 digits",
        }));
        setFormData((prev) => ({
          ...prev,
          pincode: digitsOnly.slice(0, 6),
        }));
        return;
      }
      if (value && !/^\d*$/.test(value)) {
        setErrors((prev) => ({
          ...prev,
          pincode: "Only numbers allowed",
        }));
        return;
      } else if (digitsOnly.length > 0 && digitsOnly.length < 6) {
        setErrors((prev) => ({
          ...prev,
          pincode: `${6 - digitsOnly.length} more digits required`,
        }));
      } else if (digitsOnly.length === 6) {
        setErrors((prev) => ({
          ...prev,
          pincode: "",
        }));
      }
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handlePhoneKeyDown = (e) => {
    const allowedKeys = [
      "Backspace",
      "Delete",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Tab",
      "Home",
      "End",
    ];

    if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
      return;
    }

    const hasSelection = e.currentTarget.selectionStart !== e.currentTarget.selectionEnd;

    if (/^\d$/.test(e.key) && e.currentTarget.value.length >= 10 && !hasSelection) {
      e.preventDefault();
      setErrors((prev) => ({
        ...prev,
        phone: "Only 10 characters allowed",
      }));
    }
  };

  const handlePincodeKeyDown = (e) => {
    const allowedKeys = [
      "Backspace",
      "Delete",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Tab",
      "Home",
      "End",
    ];

    if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
      return;
    }

    const hasSelection = e.currentTarget.selectionStart !== e.currentTarget.selectionEnd;

    if (/^\d$/.test(e.key) && e.currentTarget.value.length >= 6 && !hasSelection) {
      e.preventDefault();
      setErrors((prev) => ({
        ...prev,
        pincode: "Only 6 characters allowed",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.newsletter) {
      alert("Please check the newsletter box to proceed with account creation.");
      return;
    }

    const phoneError = formData.phone.length === 10 ? "" : "Phone number must be exactly 10 digits";
    const pincodeError = formData.pincode.length === 6 ? "" : "Pincode must be exactly 6 digits";

    if (phoneError || pincodeError) {
      setErrors((prev) => ({
        ...prev,
        phone: phoneError,
        pincode: pincodeError,
      }));
      alert("Please fix the errors in the form before submitting.");
      return;
    }

    // Validate phone and pincode
    if (errors.phone || errors.pincode) {
      alert("Please fix the errors in the form before submitting.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const firebaseUser = userCredential.user;

      await updateProfile(
        userCredential.user,
        {
          displayName: `${formData.firstName} ${formData.lastName}`,
        }
      );

      await setDoc(
        doc(
          db,
          "users",
          firebaseUser.uid
        ),
        {
          uid: firebaseUser.uid,

          email: firebaseUser.email,

          firstName:
            capitalizeFirstLetter(formData.firstName),

          lastName:
            capitalizeFirstLetter(formData.lastName),

          phone:
            formData.phone,

          address:
            capitalizeFirstLetter(formData.address),

          city:
            capitalizeFirstLetter(formData.city),

          pincode:
            formData.pincode,

          newsletter:
            formData.newsletter,

          role: "USER",

          createdAt:
            serverTimestamp(),
        }
      );

      // Use browser native navigation to show loading indicator
      window.location.href = "/login";
    } catch (error) {
      setLoading(false);
      console.error(error);

      if (
        error.code ===
        "auth/email-already-in-use"
      ) {
        alert("Email already exists");
      } else if (
        error.code ===
        "auth/weak-password"
      ) {
        alert("Password is too weak");
      } else if (
        error.code ===
        "auth/invalid-email"
      ) {
        alert("Invalid email");
      } else {
        alert(error.message);
      }
    }
  };

  return (
    <div style={{ width: "100%", backgroundColor: "#ffffff", display: "flex", flexDirection: "column", alignItems: "center", minHeight: "600px", paddingTop: "40px", paddingBottom: "60px" }}>
      <div style={{ width: "100%", maxWidth: "600px", paddingLeft: "20px", paddingRight: "20px" }}>

        {/* Title */}
        <h1 style={{ fontSize: "28px", fontWeight: "400", textAlign: "center", marginBottom: "40px", color: "#333333" }}>
          Register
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
            <p style={{ fontSize: "11px", color: "#666666", marginTop: "6px", margin: "6px 0 0 0" }}>
              Your password must be eight characters or more and contain an uppercase letter and number
            </p>
          </div>

          {/* First Name and Last Name Row */}
          <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "1fr 1fr", gap: "20px", marginBottom: "30px" }}>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "500", color: "#333333", display: "block", marginBottom: "8px" }}>
                First name
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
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
            <div>
              <label style={{ fontSize: "13px", fontWeight: "500", color: "#333333", display: "block", marginBottom: "8px" }}>
                Last name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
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
          </div>

          {/* Phone */}
          <div style={{ marginBottom: "30px" }}>
            <label style={{ fontSize: "13px", fontWeight: "500", color: "#333333", display: "block", marginBottom: "8px" }}>
              Phone
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onKeyDown={handlePhoneKeyDown}
              inputMode="numeric"
              maxLength="10"
              style={{
                width: "100%",
                height: "40px",
                border: errors.phone ? "1px solid #dc2626" : "1px solid #cccccc",
                backgroundColor: "#ffffff",
                padding: "10px 12px",
                fontSize: "13px",
                fontFamily: "inherit",
                boxSizing: "border-box",
                color: "#333333",
              }}
              required
            />
            {errors.phone && (
              <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "6px", margin: "6px 0 0 0" }}>
                {errors.phone}
              </p>
            )}
          </div>

          {/* Address */}
          <div style={{ marginBottom: "30px" }}>
            <label style={{ fontSize: "13px", fontWeight: "500", color: "#333333", display: "block", marginBottom: "8px" }}>
              Address
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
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

          {/* City and Pincode Row */}
          <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "1fr 1fr", gap: "20px", marginBottom: "30px" }}>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "500", color: "#333333", display: "block", marginBottom: "8px" }}>
                City
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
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
            <div>
              <label style={{ fontSize: "13px", fontWeight: "500", color: "#333333", display: "block", marginBottom: "8px" }}>
                Pincode
              </label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                onKeyDown={handlePincodeKeyDown}
                inputMode="numeric"
                maxLength="6"
                style={{
                  width: "100%",
                  height: "40px",
                  border: errors.pincode ? "1px solid #dc2626" : "1px solid #cccccc",
                  backgroundColor: "#ffffff",
                  padding: "10px 12px",
                  fontSize: "13px",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  color: "#333333",
                }}
                required
              />
              {errors.pincode && (
                <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "6px", margin: "6px 0 0 0" }}>
                  {errors.pincode}
                </p>
              )}
            </div>
          </div>

          {/* Newsletter Checkbox */}
          <div style={{ marginBottom: "30px", display: "flex", gap: "12px", alignItems: "flex-start" }}>
            <input
              type="checkbox"
              name="newsletter"
              checked={formData.newsletter}
              onChange={handleChange}
              style={{
                width: "16px",
                height: "16px",
                marginTop: "3px",
                cursor: "pointer",
                accentColor: "#000000",
              }}
            />
            <label style={{ fontSize: "12px", color: "#333333", lineHeight: "1.5" }}>
              Sign up to receive exclusive MR PORTER and other LuxExperience B.V. brands content, plus 10% off your next order on MR PORTER.
              <div style={{ marginTop: "6px" }}>
                <a href="#" style={{ color: "#0066cc", textDecoration: "none", fontSize: "12px" }}>
                  What will I receive?
                </a>
              </div>
            </label>
          </div>

          {/* Terms & Conditions */}
          <p style={{ fontSize: "11px", color: "#666666", lineHeight: "1.6", marginBottom: "30px" }}>
            By clicking &quot;Create Account&quot; you agree to join our Rewards Programme and register for an account to use additional services available on the MR PORTER website.
            <br />
            See our <a href="#" style={{ color: "#0066cc", textDecoration: "none" }}>Terms and Conditions</a> and <a href="#" style={{ color: "#0066cc", textDecoration: "none" }}>Privacy Policy</a>.
          </p>

          {/* Create Account Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              height: "40px",
              backgroundColor: "#000000",
              color: "#ffffff",
              border: "none",
              fontSize: "15px",
              fontWeight: "500",
              fontFamily: "Times New Roman, serif",
              marginBottom: "40px",
            }}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          {/* Divider */}
          <div style={{ borderTop: "1px solid #dddddd", marginBottom: "30px" }} />

          {/* Login Link */}
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "20px", color: "#333333", marginBottom: "12px", fontFamily: "Times New Roman, serif" }}>
              Already have an account
            </p>
            <button
              type="button"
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
              onClick={() => {
                // Navigate to login page
                window.location.href = "/login";
              }}
            >
              Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
