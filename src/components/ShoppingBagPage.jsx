"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { collection, doc, getDocs, increment, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { HiOutlineInformationCircle, HiOutlineShoppingBag } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AuthPopup from "@/components/AuthPopup";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { openRazorpayCheckout } from "@/lib/razorpayCheckout";

const parsePrice = (value) => {
  const amount = Number(String(value || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
};

const formatMoney = (amount, samplePrice) => {
  const sample = String(samplePrice || "");
  const prefix = sample.match(/^[^\d]+/)?.[0] || "Rs. ";
  return `${prefix}${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

export default function ShoppingBagPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, removeFromCart, clearCart } = useCart();
  const { addToWishlist } = useWishlist();
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const [pendingWishlistItem, setPendingWishlistItem] = useState(null);
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState("");

  const bagItems = cart;

  const subtotal = useMemo(
    () =>
      bagItems.reduce(
        (total, item) => total + parsePrice(item.price) * (item.quantity || 1),
        0
      ),
    [bagItems]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;

    if (appliedCoupon.type === "flat") {
      return Math.min(subtotal, Number(appliedCoupon.value || 0));
    }

    return Math.min(subtotal, (subtotal * Number(appliedCoupon.value || 0)) / 100);
  }, [appliedCoupon, subtotal]);

  const total = Math.max(0, subtotal - discountAmount);

  const handleRemove = (item) => {
    removeFromCart(item.id, item.size, item.color);
  };

  const moveToWishlist = (item) => {
    if (!user) {
      setPendingWishlistItem(item);
      setIsAuthPopupOpen(true);
      return;
    }

    addToWishlist(item);
    removeFromCart(item.id, item.size, item.color);
  };

  const handleAuthSuccess = (firebaseUser) => {
    if (pendingWishlistItem) {
      addToWishlist(pendingWishlistItem);
      removeFromCart(pendingWishlistItem.id, pendingWishlistItem.size, pendingWishlistItem.color);
      setPendingWishlistItem(null);
    }

    if (pendingCheckout) {
      setPendingCheckout(false);
      initiateRazorpayCheckout(firebaseUser);
    }
  };

  const applyPromoCode = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      setPromoMessage("Enter a promo code.");
      return;
    }

    try {
      const couponSnapshot = await getDocs(
        query(collection(db, "coupons"), where("code", "==", code))
      );
      const couponDoc = couponSnapshot.docs[0];

      if (!couponDoc) {
        setAppliedCoupon(null);
        setPromoMessage("Coupon not found.");
        return;
      }

      const coupon = { id: couponDoc.id, ...couponDoc.data() };
      const expiresAt = coupon.expires ? new Date(`${coupon.expires}T23:59:59`) : null;
      const usageLimit = Number(coupon.usageLimit || 0);
      const used = Number(coupon.used || 0);

      if (!coupon.active) {
        setPromoMessage("This coupon is not active.");
        return;
      }

      if (expiresAt && expiresAt < new Date()) {
        setPromoMessage("This coupon has expired.");
        return;
      }

      if (usageLimit && used >= usageLimit) {
        setPromoMessage("This coupon usage limit is reached.");
        return;
      }

      if (subtotal < Number(coupon.minimumAmount || 0)) {
        setPromoMessage(`Minimum order value is ${formatMoney(coupon.minimumAmount, samplePrice)}.`);
        return;
      }

      setAppliedCoupon(coupon);
      setPromoMessage(`${code} applied.`);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Unable to apply coupon:", error);
      }
      setPromoMessage("Unable to apply coupon.");
    }
  };

  const initiateRazorpayCheckout = async (firebaseUser = user) => {
    if (!firebaseUser) {
      setPendingCheckout(true);
      setIsAuthPopupOpen(true);
      return;
    }

    if (bagItems.length === 0) return;

    setCheckoutLoading(true);
    setCheckoutMessage("");

    try {
      const amount = Number(total.toFixed(2));
      const response = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          receipt: `carpediem_${Date.now().toString().slice(-8)}`,
          notes: {
            userId: firebaseUser.uid,
            itemCount: bagItems.length,
          },
        }),
      });

      let payload = null;

      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.error || "Unable to initialize payment.");
      }

      await openRazorpayCheckout({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount,
        name: "Carpe Diem",
        description: `Purchase ${bagItems.length} item${bagItems.length > 1 ? "s" : ""}`,
        orderId: payload.order.id,
        prefill: {
          name: firebaseUser.displayName || "",
          email: firebaseUser.email || "",
          contact: firebaseUser.phoneNumber || "",
        },
        onSuccess: async (paymentResponse) => {
          try {
            setCheckoutLoading(true);
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                ...paymentResponse,
                userId: firebaseUser.uid,
                products: bagItems,
                shippingAddress: {
                  fullName: firebaseUser.displayName || "Customer",
                  email: firebaseUser.email || "",
                },
                totalAmount: amount,
              }),
            });

            const verifyPayload = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyPayload?.success) {
              throw new Error(verifyPayload?.error || "Unable to verify payment.");
            }

            if (appliedCoupon?.id) {
              await updateDoc(doc(db, "coupons", appliedCoupon.id), {
                used: increment(1),
                updatedAt: serverTimestamp(),
              });
            }

            setBagItems(clearBagItems());
            setAppliedCoupon(null);
            setPromoCode("");
            setPromoMessage("");
            setCheckoutMessage("Payment completed successfully.");
            router.push("/order-success");
          } catch (error) {
            console.error("Unable to verify Razorpay payment:", error);
            setCheckoutMessage(error.message || "Payment was completed but your order could not be saved.");
          } finally {
            setCheckoutLoading(false);
          }
        },
        onFailure: (message) => {
          setCheckoutMessage(message || "Payment was not completed. Please try again.");
        },
      });
    } catch (error) {
      console.error("Unable to start Razorpay checkout:", error);
      setCheckoutMessage(error.message || "Unable to start payment.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (bagItems.length === 0) {
    return (
      <section
        style={{
          minHeight: "520px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          backgroundColor: "#ffffff",
          padding: "60px 20px",
        }}
      >
        <div>
          <div
            style={{
              width: "156px",
              height: "156px",
              borderRadius: "50%",
              backgroundColor: "#d9f0ef",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 36px",
            }}
          >
            <HiOutlineShoppingBag size={82} strokeWidth={1.1} color="#333333" />
          </div>
          <h1
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "22px",
              fontWeight: 400,
              marginBottom: "24px",
            }}
          >
            Add items to your Shopping Bag
          </h1>
          <Link
            href="/products"
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "18px",
              borderBottom: "1px solid #666666",
              paddingBottom: "3px",
            }}
          >
            Shop What&apos;s New
          </Link>
        </div>
      </section>
    );
  }

  const samplePrice = bagItems[0]?.price;

  return (
    <section style={{ backgroundColor: "#ffffff", color: "#111111", padding: "42px 0 84px" }}>
      <div
        style={{
          width: "calc(100% - 130px)",
          maxWidth: "1290px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 282px",
          gap: "30px",
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "34px",
              fontWeight: 400,
              marginBottom: "12px",
            }}
          >
            Shopping Bag
          </h1>
          <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "16px", marginBottom: "28px" }}>
            {bagItems.length} {bagItems.length === 1 ? "item" : "items"}
          </p>

          <div style={{ borderTop: "1px solid #dddddd" }}>
            {bagItems.map((item) => (
              <div
                key={`${item.id}-${item.size}-${item.color}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "86px minmax(0, 1fr)",
                  gap: "22px",
                  paddingTop: "22px",
                  marginBottom: "36px",
                }}
              >
                <Link href={`/products/${item.id}`}>
                  <div style={{ width: "86px", height: "114px", backgroundColor: "#eeeeee" }}>
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : null}
                  </div>
                </Link>

                <div style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
                  <p style={{ fontSize: "15px", textTransform: "uppercase", marginBottom: "3px" }}>
                    {item.brand}
                  </p>
                  <p style={{ fontSize: "15px", color: "#333333", marginBottom: "18px" }}>
                    {item.name}
                  </p>
                  <p style={{ fontSize: "15px", color: "#333333", marginBottom: "14px" }}>
                    {item.color || "Default"} <span style={{ color: "#777777" }}>+</span> {item.size || "One size"}{" "}
                    <span style={{ color: "#777777" }}>+</span> Qty: {item.quantity || 1}
                  </p>
                  <p style={{ fontSize: "16px", fontWeight: 700, marginBottom: "5px" }}>
                    {item.price}
                  </p>
                  <p style={{ fontSize: "14px", color: "#333333", marginBottom: "5px" }}>
                    Including Tax: {formatMoney(parsePrice(item.price) * 0.18, item.price)}
                  </p>
                  <p style={{ fontSize: "14px", color: "#333333", marginBottom: "28px" }}>
                    Including Duties: {formatMoney(parsePrice(item.price) * 0.08, item.price)}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    style={{ border: "none", background: "transparent", fontFamily: "inherit", fontSize: "15px" }}
                  >
                    Remove from Bag
                  </button>
                  <span style={{ margin: "0 14px", color: "#777777" }}>+</span>
                  <button
                    type="button"
                    onClick={() => moveToWishlist(item)}
                    style={{ border: "none", background: "transparent", fontFamily: "inherit", fontSize: "15px" }}
                  >
                    Move to your Wish List
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside style={{ fontFamily: "Georgia, 'Times New Roman', serif", paddingTop: "86px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 400, marginBottom: "20px" }}>Order summary</h2>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15px", marginBottom: "12px" }}>
            <span>Item Sub-Total</span>
            <span>{formatMoney(subtotal, samplePrice)}</span>
          </div>
          {appliedCoupon && (
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15px", marginBottom: "12px", color: "#166534" }}>
              <span>Discount ({appliedCoupon.code})</span>
              <span>-{formatMoney(discountAmount, samplePrice)}</span>
            </div>
          )}
          <div style={{ height: "1px", backgroundColor: "#cccccc", marginBottom: "14px" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "16px", fontWeight: 700, marginBottom: "18px" }}>
            <span>Total</span>
            <span>{formatMoney(total, samplePrice)}</span>
          </div>
          <div style={{ height: "1px", backgroundColor: "#cccccc", marginBottom: "16px" }} />
          <div
            style={{
              display: "flex",
              gap: "10px",
              backgroundColor: "#eaf6ff",
              border: "1px solid #c8dff0",
              padding: "10px",
              fontSize: "14px",
              lineHeight: 1.15,
              marginBottom: "28px",
            }}
          >
            <HiOutlineInformationCircle size={24} />
            <span>Any applicable taxes and/or duties have been applied to your Bag</span>
          </div>

          <h3 style={{ fontSize: "18px", fontWeight: 400, marginBottom: "26px" }}>Add a promo code</h3>
          <div style={{ display: "flex", gap: "14px", marginBottom: "30px" }}>
            <input
              placeholder="Enter code"
              value={promoCode}
              onChange={(event) => setPromoCode(event.target.value)}
              style={{
                width: "170px",
                height: "38px",
                border: "1px solid #cccccc",
                padding: "8px 12px",
                fontFamily: "inherit",
              }}
            />
            <button type="button" onClick={applyPromoCode} style={{ flex: 1, border: "1px solid #eeeeee", backgroundColor: "#ffffff" }}>
              Apply
            </button>
          </div>
          {promoMessage && (
            <p style={{ marginTop: "-20px", marginBottom: "22px", fontSize: "13px", color: appliedCoupon ? "#166534" : "#b91c1c" }}>
              {promoMessage}
            </p>
          )}

          <button
            type="button"
            onClick={() => initiateRazorpayCheckout()}
            disabled={checkoutLoading}
            style={{
              width: "100%",
              height: "36px",
              backgroundColor: "#000000",
              color: "#ffffff",
              border: "none",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontWeight: 700,
              marginBottom: "10px",
              opacity: checkoutLoading ? 0.7 : 1,
            }}
          >
            {checkoutLoading ? "Processing payment..." : "Pay Now"}
          </button>
          {checkoutMessage && (
            <p style={{ marginBottom: "20px", fontSize: "13px", color: "#b91c1c" }}>{checkoutMessage}</p>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: "7px", fontSize: "13px", fontWeight: 700 }}>
            {["MC", "Visa", "Amex", "JCB", "UPI", "Apple Pay", "PayPal"].map((payment) => (
              <span
                key={payment}
                style={{
                  border: "1px solid #dddddd",
                  padding: "6px 8px",
                  minWidth: "45px",
                  textAlign: "center",
                  color: payment === "PayPal" ? "#0066b3" : "#111111",
                }}
              >
                {payment}
              </span>
            ))}
          </div>
        </aside>
      </div>

      <AuthPopup
        isOpen={isAuthPopupOpen}
        onClose={() => {
          setIsAuthPopupOpen(false);
          setPendingWishlistItem(null);
          setPendingCheckout(false);
        }}
        onAuthenticated={handleAuthSuccess}
      />
    </section>
  );
}
