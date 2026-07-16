"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HiOutlineAdjustmentsHorizontal, HiOutlineEye, HiOutlineEyeSlash, HiOutlineXMark } from "react-icons/hi2";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

const getDisplayName = (user) =>
  user?.displayName?.split(" ")[0] || user?.email?.split("@")[0] || "Customer";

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

function WishlistAuthForm() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signInForm, setSignInForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);

  const inputStyle = {
    width: "100%",
    height: "40px",
    border: "1px solid #cccccc",
    backgroundColor: "#ffffff",
    color: "#111111",
    fontSize: "14px",
    padding: "8px 12px",
  };

  const handleSignIn = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await signIn(signInForm.email, signInForm.password);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error(error);
      }
      alert(error.code === "auth/invalid-credential" ? "Invalid email or password" : error.message);
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const displayName = `${registerForm.firstName} ${registerForm.lastName}`.trim();
      await signUp(registerForm.email, registerForm.password, displayName);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error(error);
      }
      alert(error.message);
      setLoading(false);
    }
  };

  return (
    <section style={{ backgroundColor: "#ffffff", padding: "44px 20px 72px" }}>
      <div style={{ width: "100%", maxWidth: "560px", margin: "0 auto" }}>
        {mode === "signin" ? (
          <form onSubmit={handleSignIn}>
            <h1
              style={{
                textAlign: "center",
                fontSize: "30px",
                fontWeight: 400,
                marginBottom: "46px",
              }}
            >
              Sign in
            </h1>

            <div style={{ marginBottom: "30px" }}>
              <label style={{ display: "block", fontSize: "14px", marginBottom: "10px" }}>
                Email
              </label>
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

            <div style={{ marginBottom: "30px" }}>
              <label style={{ display: "block", fontSize: "14px", marginBottom: "10px" }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={signInForm.password}
                  onChange={(event) =>
                    setSignInForm((prev) => ({ ...prev, password: event.target.value }))
                  }
                  style={{ ...inputStyle, paddingRight: "44px" }}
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
                    color: "#555555",
                    display: "flex",
                  }}
                >
                  {showPassword ? <HiOutlineEyeSlash size={22} /> : <HiOutlineEye size={22} />}
                </button>
              </div>
            </div>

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
                fontSize: "16px",
                fontWeight: 700,
                marginBottom: "24px",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            <div style={{ textAlign: "center", marginBottom: "28px" }}>
              <Link
                href="/forgot-password"
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "16px",
                }}
              >
                Forgot your password?
              </Link>
            </div>

            <div style={{ borderTop: "1px solid #dddddd", paddingTop: "34px", textAlign: "center" }}>
              <p
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "20px",
                  marginBottom: "18px",
                }}
              >
                Don&apos;t have an account?
              </p>
              <button
                type="button"
                onClick={() => setMode("register")}
                style={{
                  width: "100%",
                  height: "40px",
                  backgroundColor: "#ffffff",
                  border: "1px solid #111111",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "16px",
                }}
              >
                Create Account
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <h1
              style={{
                textAlign: "center",
                fontSize: "26px",
                fontWeight: 400,
                marginBottom: "28px",
              }}
            >
              Register
            </h1>

            {[
              ["email", "Email", "email"],
              ["password", "Password", showPassword ? "text" : "password"],
              ["phone", "Phone", "tel"],
              ["address", "Address", "text"],
            ].map(([name, label, type]) => (
              <div key={name} style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", fontSize: "13px", marginBottom: "8px" }}>
                  {label}
                </label>
                <input
                  type={type}
                  value={registerForm[name]}
                  onChange={(event) =>
                    setRegisterForm((prev) => ({ ...prev, [name]: event.target.value }))
                  }
                  style={inputStyle}
                  required
                />
              </div>
            ))}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "20px" }}>
              {[
                ["firstName", "First name"],
                ["lastName", "Last name"],
              ].map(([name, label]) => (
                <div key={name}>
                  <label style={{ display: "block", fontSize: "13px", marginBottom: "8px" }}>
                    {label}
                  </label>
                  <input
                    type="text"
                    value={registerForm[name]}
                    onChange={(event) =>
                      setRegisterForm((prev) => ({ ...prev, [name]: event.target.value }))
                    }
                    style={inputStyle}
                    required
                  />
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "24px" }}>
              {[
                ["city", "City"],
                ["pincode", "Pincode"],
              ].map(([name, label]) => (
                <div key={name}>
                  <label style={{ display: "block", fontSize: "13px", marginBottom: "8px" }}>
                    {label}
                  </label>
                  <input
                    type="text"
                    value={registerForm[name]}
                    onChange={(event) =>
                      setRegisterForm((prev) => ({ ...prev, [name]: event.target.value }))
                    }
                    style={inputStyle}
                    required
                  />
                </div>
              ))}
            </div>

            <label style={{ display: "flex", gap: "10px", fontSize: "12px", lineHeight: 1.45, marginBottom: "22px" }}>
              <input
                type="checkbox"
                checked={registerForm.newsletter}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, newsletter: event.target.checked }))
                }
                style={{ marginTop: "2px" }}
              />
              <span>
                Sign up to receive exclusive content, plus 10% off your next order.
              </span>
            </label>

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
              <p
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "20px",
                  marginBottom: "14px",
                }}
              >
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
    </section>
  );
}

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const wishlistItems = wishlist || [];

  const removeItem = (productId) => {
    removeFromWishlist(productId);
  };

  const addItemToBag = (item) => {
    addToCart(item, 1, "M", "Default");
    removeItem(item.id);
  };

  if (authLoading) {
    return (
      <section style={{ minHeight: "420px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        Loading...
      </section>
    );
  }

  if (!user) {
    return <WishlistAuthForm />;
  }

  return (
    <section style={{ backgroundColor: "#ffffff", color: "#111111", padding: "34px 0 72px" }}>
      <div style={{ width: "calc(100% - 64px)", maxWidth: "1320px", margin: "0 auto" }}>
        <h1
          style={{
            fontSize: "15px",
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.4px",
            marginBottom: "34px",
          }}
        >
          {getDisplayName(user)}&apos;s Wish List
        </h1>

        {wishlistItems.length === 0 ? (
          <div
            style={{
              minHeight: "520px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "34px 0 70px",
            }}
          >
            <div style={{ width: "100%", maxWidth: "620px" }}>
              <div
                style={{
                  width: "210px",
                  height: "170px",
                  margin: "0 auto 34px",
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: "10px 14px 18px",
                    borderRadius: "46% 54% 52% 48%",
                    backgroundColor: "#d7f3f2",
                  }}
                />
                <div
                  style={{
                    position: "relative",
                    width: "112px",
                    height: "132px",
                    backgroundColor: "#ffffff",
                    border: "1px solid #8f8f8f",
                    transform: "rotate(-14deg)",
                    boxShadow: "0 2px 0 rgba(0, 0, 0, 0.08)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    paddingTop: "22px",
                    fontFamily: "Georgia, 'Times New Roman', serif",
                  }}
                >
                  <div
                    style={{
                      width: "18px",
                      height: "18px",
                      border: "1px solid #111111",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "11px",
                      marginBottom: "10px",
                    }}
                  >
                    *
                  </div>
                  <span style={{ fontSize: "20px", fontStyle: "italic" }}>Wish List</span>
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: "58px",
                    bottom: "12px",
                    width: "10px",
                    height: "74px",
                    border: "1px solid #555555",
                    backgroundColor: "#ffffff",
                    transform: "rotate(22deg)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "82px",
                    bottom: "10px",
                    width: "10px",
                    height: "82px",
                    border: "1px solid #555555",
                    backgroundColor: "#ffffff",
                    transform: "rotate(16deg)",
                  }}
                />
              </div>

              <h2
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "32px",
                  fontWeight: 400,
                  lineHeight: 1.2,
                  marginBottom: "22px",
                }}
              >
                This Wish List is currently empty
              </h2>
              <p
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "20px",
                  marginBottom: "52px",
                }}
              >
                Add all your favourites to this Wish List
              </p>
              <Link
                href="/products"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: "180px",
                  height: "50px",
                  border: "1px solid #111111",
                  backgroundColor: "#ffffff",
                  color: "#111111",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "20px",
                }}
              >
                Shop What&apos;s New
              </Link>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: "24px",
            }}
          >
            {wishlistItems.map((item) => (
              <article key={item.id}>
                <div
                  style={{
                    position: "relative",
                    aspectRatio: "3 / 4",
                    backgroundColor: "#eeeeee",
                    marginBottom: "10px",
                  }}
                >
                  <Link href={`/products/${item.id}`}>
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        style={{ objectFit: "cover" }}
                      />
                    ) : null}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove from wishlist"
                    style={{
                      position: "absolute",
                      top: "8px",
                      right: "8px",
                      width: "24px",
                      height: "24px",
                      borderRadius: "50%",
                      border: "none",
                      backgroundColor: "#ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <HiOutlineXMark size={17} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => addItemToBag(item)}
                  style={{
                    width: "100%",
                    height: "34px",
                    backgroundColor: "#000000",
                    color: "#ffffff",
                    border: "none",
                    fontSize: "12px",
                    fontWeight: 700,
                    marginBottom: "14px",
                  }}
                >
                  Add to Bag
                </button>
                <p style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", marginBottom: "5px" }}>
                  {item.brand}
                </p>
                <p style={{ fontSize: "12px", lineHeight: 1.35, marginBottom: "9px" }}>
                  {item.name}
                </p>
                <p style={{ fontSize: "12px", color: "#555555", marginBottom: "5px" }}>
                  One size
                </p>
                <p style={{ fontSize: "13px", fontWeight: 700 }}>{item.price}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
