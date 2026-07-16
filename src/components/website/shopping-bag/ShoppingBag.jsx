"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { collection, doc, getDocs, increment, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { HiOutlineChevronDown, HiOutlineChevronUp, HiOutlineInformationCircle, HiOutlineShoppingBag } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AuthPopup from "@/components/shared/AuthPopup";
import CartItemCard from "./CartItemCard";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { openRazorpayCheckout } from "@/lib/razorpayCheckout";
import { useViewportFlags } from "@/lib/useViewportFlags";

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
  const { cart, removeFromCart, clearCart, updateQuantity } = useCart();
  const { addToWishlist } = useWishlist();
  const { isMax768 } = useViewportFlags();
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const [pendingWishlistItem, setPendingWishlistItem] = useState(null);
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [updatingItemKey, setUpdatingItemKey] = useState(null);
  const [isSummaryOpen, setIsSummaryOpen] = useState(!isMax768);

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

  const handleRemove = async (item) => {
    const itemKey = `${item.id}-${item.size || "default"}-${item.color || "default"}`;
    setUpdatingItemKey(itemKey);
    setCheckoutLoading(true);
    try {
      await removeFromCart(item.id, item.size, item.color);
    } finally {
      setUpdatingItemKey(null);
      setCheckoutLoading(false);
    }
  };

  const handleQuantityUpdate = async (item, quantity) => {
    const itemKey = `${item.id}-${item.size || "default"}-${item.color || "default"}`;
    setUpdatingItemKey(itemKey);
    setCheckoutLoading(true);
    try {
      await updateQuantity(item.id, item.size, item.color, quantity);
    } finally {
      setUpdatingItemKey(null);
      setCheckoutLoading(false);
    }
  };

  const moveToWishlist = async (item) => {
    if (!user) {
      setPendingWishlistItem(item);
      setIsAuthPopupOpen(true);
      return;
    }

    const itemKey = `${item.id}-${item.size || "default"}-${item.color || "default"}`;
    setUpdatingItemKey(itemKey);
    setCheckoutLoading(true);
    try {
      addToWishlist(item);
      await removeFromCart(item.id, item.size, item.color);
    } finally {
      setUpdatingItemKey(null);
      setCheckoutLoading(false);
    }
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
      const startsAt = coupon.startsAt ? new Date(`${coupon.startsAt}T00:00:00`) : null;
      const expiresAt = coupon.endsAt || coupon.expires
        ? new Date(`${coupon.endsAt || coupon.expires}T23:59:59`)
        : null;
      const usageLimit = Number(coupon.usageLimit || 0);
      const used = Number(coupon.used || 0);

      if (!coupon.active) {
        setPromoMessage("This coupon is not active.");
        return;
      }

      if (startsAt && startsAt > new Date()) {
        setPromoMessage("This coupon is not active yet.");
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

            await clearCart();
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
      <section style={{ minHeight: "560px", display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 20px", background: "#f6f6f1" }}>
        <div style={{ maxWidth: "520px", width: "100%", textAlign: "center", padding: "48px 24px", background: "#ffffff", border: "1px solid #e5e5dc", borderRadius: "4px", boxShadow: "0 14px 34px rgba(0, 0, 0, 0.04)" }}>
          <div style={{ width: "168px", height: "168px", borderRadius: "50%", background: "#efefe8", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "28px" }}>
            <HiOutlineShoppingBag size={78} color="#111111" />
          </div>
          <h1 style={{ margin: "0 0 12px", fontFamily: "Times New Roman, serif", fontSize: "28px", fontWeight: 700, color: "#111111" }}>
            Your cart is empty
          </h1>
          <p style={{ margin: "0 0 24px", fontSize: "15px", color: "#666666", lineHeight: 1.7, fontFamily: "Times New Roman, serif" }}>
            Add a few signature pieces and return when you are ready to complete your order.
          </p>
          <Link href="/products" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "46px", padding: "0 24px", background: "#111111", color: "#ffffff", borderRadius: "4px", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  const samplePrice = bagItems[0]?.price;

  return (
    <section style={{ padding: "42px 0 80px", backgroundColor: "#f6f6f1", color: "#111111" }}>
      <div style={{ width: "min(1280px, calc(100% - 40px))", margin: "0 auto", display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "minmax(0, 1fr) 330px", gap: isMax768 ? "24px" : "32px", alignItems: "start" }}>
        <div>
          <div style={{ marginBottom: "20px" }}>
            <h1 style={{ fontFamily: "Times New Roman, serif", fontSize: isMax768 ? "28px" : "34px", fontWeight: 700, margin: "0 0 8px", color: "#111111" }}>
              Shopping Bag
            </h1>
            <p style={{ fontFamily: "Times New Roman, serif", fontSize: "15px", margin: 0, color: "#666666" }}>
              {bagItems.length} {bagItems.length === 1 ? "item" : "items"}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {bagItems.map((item) => (
              <CartItemCard
                key={`${item.id}-${item.size || "default"}-${item.color || "default"}`}
                item={item}
                onUpdateQuantity={handleQuantityUpdate}
                onRemove={handleRemove}
                onMoveToWishlist={moveToWishlist}
                isUpdating={checkoutLoading}
                updatingItemKey={updatingItemKey}
              />
            ))}
          </div>
        </div>

        <aside style={{ fontFamily: "Times New Roman, serif", position: isMax768 ? "static" : "sticky", top: isMax768 ? "auto" : "24px" }}>
          {isMax768 && (
            <button type="button" onClick={() => setIsSummaryOpen((value) => !value)} style={{ width: "100%", border: "1px solid #d8d8ce", background: "#ffffff", borderRadius: "4px", padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px", cursor: "pointer", fontSize: "15px", fontWeight: 700, color: "#111111" }}>
              Order Summary {isSummaryOpen ? <HiOutlineChevronUp size={18} /> : <HiOutlineChevronDown size={18} />}
            </button>
          )}

          {(isSummaryOpen || !isMax768) && (
            <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMax768 ? "20px" : "24px", boxShadow: "0 14px 36px rgba(0, 0, 0, 0.04)" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 700, margin: "0 0 16px", color: "#111111" }}>Order Summary</h2>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#666666", marginBottom: "10px" }}>
                <span>Subtotal</span>
                <span>{formatMoney(subtotal, samplePrice)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#666666", marginBottom: "10px" }}>
                <span>Discount</span>
                <span>{appliedCoupon ? `-${formatMoney(discountAmount, samplePrice)}` : "—"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#666666", marginBottom: "10px" }}>
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div style={{ height: "1px", backgroundColor: "#e5e5dc", margin: "14px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "18px", fontWeight: 700, color: "#111111", marginBottom: "18px" }}>
                <span>Estimated Total</span>
                <span>{formatMoney(total, samplePrice)}</span>
              </div>
              <div style={{ display: "flex", gap: "10px", border: "1px solid #e5e5dc", borderRadius: "4px", padding: "10px", marginBottom: "16px", background: "#fafaf6" }}>
                <HiOutlineInformationCircle size={18} color="#666666" />
                <span style={{ fontSize: "13px", color: "#666666", lineHeight: 1.5 }}>Taxes and duties are calculated at checkout.</span>
              </div>
              <div style={{ display: "flex", gap: "10px", marginBottom: "14px" }}>
                <input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} placeholder="Coupon code" style={{ flex: 1, height: "42px", border: "1px solid #d8d8ce", borderRadius: "4px", padding: "0 12px", fontFamily: "Times New Roman, serif", fontSize: "14px" }} />
                <button type="button" onClick={applyPromoCode} style={{ minHeight: "42px", padding: "0 16px", border: "1px solid #111111", background: "#111111", color: "#ffffff", borderRadius: "4px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontSize: "14px" }}>
                  Apply
                </button>
              </div>
              {promoMessage && <p style={{ margin: "0 0 14px", fontSize: "13px", color: appliedCoupon ? "#166534" : "#b91c1c" }}>{promoMessage}</p>}
              <button type="button" onClick={() => initiateRazorpayCheckout()} disabled={checkoutLoading} style={{ width: "100%", height: "46px", border: "none", borderRadius: "4px", background: "#111111", color: "#ffffff", fontFamily: "Times New Roman, serif", fontSize: "14px", fontWeight: 700, cursor: checkoutLoading ? "default" : "pointer", opacity: checkoutLoading ? 0.75 : 1, marginBottom: "10px" }}>
                {checkoutLoading ? "Processing..." : "Proceed to Checkout"}
              </button>
              <Link href="/products" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "46px", border: "1px solid #111111", borderRadius: "4px", color: "#111111", textDecoration: "none", fontFamily: "Times New Roman, serif", fontSize: "14px", fontWeight: 700 }}>
                Continue Shopping
              </Link>
              {checkoutMessage && <p style={{ marginTop: "12px", fontSize: "13px", color: "#b91c1c" }}>{checkoutMessage}</p>}
            </div>
          )}
        </aside>
      </div>

      <AuthPopup isOpen={isAuthPopupOpen} onClose={() => { setIsAuthPopupOpen(false); setPendingWishlistItem(null); setPendingCheckout(false); }} onAuthenticated={handleAuthSuccess} />
    </section>
  );
}
