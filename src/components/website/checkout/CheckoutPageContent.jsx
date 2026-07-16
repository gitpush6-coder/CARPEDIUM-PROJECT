"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { HiOutlineCreditCard, HiOutlineTruck, HiOutlinePlusCircle } from "react-icons/hi2";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useViewportFlags } from "@/lib/useViewportFlags";
import CheckoutAddressCard from "./CheckoutAddressCard";
import CheckoutSummaryCard from "./CheckoutSummaryCard";
import { openRazorpayCheckout } from "@/lib/razorpayCheckout";
import { collection, doc, getDocs, increment, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

const parsePrice = (value) => {
  const amount = Number(String(value || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
};

const samplePrice = (price) => {
  const sample = String(price || "");
  const prefix = sample.match(/^[^\d]+/)?.[0] || "Rs. ";
  return `${prefix}${Number(price || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

const savedAddresses = [
  {
    id: "home",
    type: "Home",
    fullName: "Aarav Sharma",
    line1: "17, River View Apartments",
    line2: "Near City Center",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001",
    phone: "+91 98765 43210",
  },
  {
    id: "office",
    type: "Office",
    fullName: "Aarav Sharma",
    line1: "8th Floor, Crest Tower",
    line2: "Bandra Kurla Complex",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400051",
    phone: "+91 98765 43210",
  },
];

export default function CheckoutPageContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart } = useCart();
  const { isMax768 } = useViewportFlags();
  const [selectedAddressId, setSelectedAddressId] = useState(savedAddresses[0].id);
  const [selectedPayment, setSelectedPayment] = useState("razorpay");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [message, setMessage] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [promoMessage, setPromoMessage] = useState("");

  const bagItems = cart;

  const subtotal = useMemo(() => bagItems.reduce((total, item) => total + parsePrice(item.price) * (item.quantity || 1), 0), [bagItems]);
  const shipping = subtotal >= 999 ? 0 : 50;
  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === "flat") {
      return Math.min(subtotal, Number(appliedCoupon.value || 0));
    }
    return Math.min(subtotal, (subtotal * Number(appliedCoupon.value || 0)) / 100);
  }, [appliedCoupon, subtotal]);
  const total = Math.max(0, subtotal + shipping - discountAmount);
  const selectedAddress = savedAddresses.find((address) => address.id === selectedAddressId) || savedAddresses[0];

  const applyPromoCode = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      setPromoMessage("Enter a promo code.");
      return;
    }

    try {
      const couponSnapshot = await getDocs(query(collection(db, "coupons"), where("code", "==", code)));
      const couponDoc = couponSnapshot.docs[0];
      if (!couponDoc) {
        setAppliedCoupon(null);
        setPromoMessage("Coupon not found.");
        return;
      }
      const coupon = { id: couponDoc.id, ...couponDoc.data() };
      if (!coupon.active) {
        setPromoMessage("This coupon is not active.");
        return;
      }
      if (subtotal < Number(coupon.minimumAmount || 0)) {
        setPromoMessage(`Minimum order value is ${samplePrice(coupon.minimumAmount || 0)}.`);
        return;
      }
      setAppliedCoupon(coupon);
      setPromoMessage(`${code} applied.`);
    } catch (error) {
      setPromoMessage("Unable to apply coupon.");
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      setMessage("Please sign in to continue.");
      return;
    }
    if (bagItems.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    setIsPlacingOrder(true);
    setMessage("");

    try {
      if (selectedPayment === "razorpay") {
        const amount = Number(total.toFixed(2));
        const response = await fetch("/api/payments/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount, receipt: `carpediem_${Date.now().toString().slice(-8)}`, notes: { userId: user.uid, itemCount: bagItems.length } }),
        });
        const payload = await response.json();
        if (!response.ok || !payload?.success) throw new Error(payload?.error || "Unable to initialize payment.");
        await openRazorpayCheckout({
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount,
          name: "Carpe Diem",
          description: `Purchase ${bagItems.length} item${bagItems.length > 1 ? "s" : ""}`,
          orderId: payload.order.id,
          prefill: { name: user.displayName || "", email: user.email || "", contact: user.phoneNumber || "" },
          onSuccess: async (paymentResponse) => {
            try {
              const verifyResponse = await fetch("/api/payments/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...paymentResponse, userId: user.uid, products: bagItems, shippingAddress: selectedAddress, totalAmount: amount }),
              });
              const verifyPayload = await verifyResponse.json();
              if (!verifyResponse.ok || !verifyPayload?.success) throw new Error(verifyPayload?.error || "Unable to verify payment.");
              if (appliedCoupon?.id) {
                await updateDoc(doc(db, "coupons", appliedCoupon.id), { used: increment(1), updatedAt: serverTimestamp() });
              }
              setMessage("Payment completed successfully.");
              router.push("/order-success");
            } catch (error) {
              setMessage(error.message || "Payment was completed but your order could not be saved.");
            }
          },
          onFailure: (message) => {
            setMessage(message || "Payment was not completed. Please try again.");
          },
        });
      } else {
        setMessage("Cash on delivery is available as a placeholder selection. Please choose Razorpay to continue.");
      }
    } catch (error) {
      setMessage(error.message || "Unable to place order.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <section style={{ padding: "42px 0 80px", backgroundColor: "#f6f6f1" }}>
      <div style={{ width: "min(1280px, calc(100% - 40px))", margin: "0 auto", display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "minmax(0, 1fr) 360px", gap: "32px", alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
              <HiOutlineTruck size={18} color="#111111" />
              <h1 style={{ margin: 0, fontFamily: "Times New Roman, serif", fontSize: "28px", fontWeight: 700, color: "#111111" }}>Checkout</h1>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", fontFamily: "Times New Roman, serif", fontSize: "14px", color: "#666666" }}>
              <span style={{ padding: "6px 10px", borderRadius: "999px", background: "#111111", color: "#ffffff" }}>1. Shipping</span>
              <span>→</span>
              <span style={{ padding: "6px 10px", borderRadius: "999px", background: "#f0f0ea", color: "#111111" }}>2. Payment</span>
            </div>
          </div>

          <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "14px" }}>
              <h2 style={{ margin: 0, fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Shipping Address</h2>
              <button type="button" style={{ border: "1px solid #111111", background: "#ffffff", color: "#111111", borderRadius: "4px", padding: "8px 12px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontSize: "14px", fontWeight: 700 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><HiOutlinePlusCircle size={14} /> Add New Address</span>
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {savedAddresses.map((address) => (
                <CheckoutAddressCard key={address.id} address={address} isSelected={selectedAddressId === address.id} onSelect={() => setSelectedAddressId(address.id)} onEdit={() => setSelectedAddressId(address.id)} />
              ))}
            </div>
            {selectedAddress && (
              <div style={{ marginTop: "14px", borderTop: "1px solid #e5e5dc", paddingTop: "14px", fontFamily: "Times New Roman, serif", fontSize: "14px", color: "#444444" }}>
                <div style={{ fontWeight: 700, color: "#111111", marginBottom: "4px" }}>{selectedAddress.fullName}</div>
                <div>{selectedAddress.line1}</div>
                {selectedAddress.line2 && <div>{selectedAddress.line2}</div>}
                <div>{selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}</div>
                <div>{selectedAddress.phone}</div>
              </div>
            )}
          </div>

          <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px" }}>
            <h2 style={{ margin: "0 0 14px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Payment Method</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <button type="button" onClick={() => setSelectedPayment("razorpay")} style={{ border: selectedPayment === "razorpay" ? "1px solid #111111" : "1px solid #d8d8ce", background: selectedPayment === "razorpay" ? "#f8f8f2" : "#ffffff", borderRadius: "4px", padding: "14px 16px", textAlign: "left", cursor: "pointer" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                  <HiOutlineCreditCard size={16} color="#111111" />
                  <span style={{ fontFamily: "Times New Roman, serif", fontSize: "15px", fontWeight: 700, color: "#111111" }}>Razorpay</span>
                </div>
                <div style={{ fontFamily: "Times New Roman, serif", fontSize: "13px", color: "#666666" }}>Secure card, UPI, wallet, and net banking support.</div>
              </button>
              <button type="button" onClick={() => setSelectedPayment("cod")} style={{ border: selectedPayment === "cod" ? "1px solid #111111" : "1px solid #d8d8ce", background: selectedPayment === "cod" ? "#f8f8f2" : "#ffffff", borderRadius: "4px", padding: "14px 16px", textAlign: "left", cursor: "pointer" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                  <HiOutlineTruck size={16} color="#111111" />
                  <span style={{ fontFamily: "Times New Roman, serif", fontSize: "15px", fontWeight: 700, color: "#111111" }}>Cash on Delivery</span>
                </div>
                <div style={{ fontFamily: "Times New Roman, serif", fontSize: "13px", color: "#666666" }}>Available as a placeholder selection for the premium flow.</div>
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", padding: "16px", background: "#ffffff" }}>
            <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
              <input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} placeholder="Coupon code" style={{ flex: 1, height: "42px", border: "1px solid #d8d8ce", borderRadius: "4px", padding: "0 12px", fontFamily: "Times New Roman, serif", fontSize: "14px" }} />
              <button type="button" onClick={applyPromoCode} style={{ minHeight: "42px", padding: "0 16px", border: "1px solid #111111", background: "#111111", color: "#ffffff", borderRadius: "4px", cursor: "pointer", fontFamily: "Times New Roman, serif", fontSize: "14px" }}>Apply</button>
            </div>
            {promoMessage && <p style={{ margin: "0 0 8px", fontSize: "13px", color: appliedCoupon ? "#166534" : "#b91c1c" }}>{promoMessage}</p>}
          </div>
          <CheckoutSummaryCard items={bagItems} subtotal={subtotal} shipping={shipping} discount={discountAmount} total={total} selectedPayment={selectedPayment} onPlaceOrder={handlePlaceOrder} isPlacingOrder={isPlacingOrder} placeOrderDisabled={bagItems.length === 0} />
        </div>
      </div>
      {message && <div style={{ width: "min(1280px, calc(100% - 40px))", margin: "16px auto 0", padding: "12px 14px", borderRadius: "4px", background: "#111111", color: "#ffffff", fontFamily: "Times New Roman, serif", fontSize: "14px" }}>{message}</div>}
    </section>
  );
}
