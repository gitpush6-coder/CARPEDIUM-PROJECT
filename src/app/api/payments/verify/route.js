import { NextResponse } from "next/server";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { adminDb } from "@/lib/firebase-admin";
import { Timestamp } from "firebase-admin/firestore";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
      products,
      shippingAddress,
      totalAmount,
      paymentMethod = "razorpay",
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Payment data is incomplete" }, { status: 400 });
    }

    const isValidSignature = verifyRazorpaySignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid Razorpay signature" }, { status: 400 });
    }

    if (!adminDb) {
      return NextResponse.json({ error: "Firebase Admin is not initialized" }, { status: 500 });
    }

    const orderDoc = {
      userId: userId || null,
      products: products || [],
      shippingAddress: shippingAddress || {},
      totalAmount: Number(totalAmount) || 0,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: "paid",
      paymentMethod,
      createdAt: Timestamp.now(),
    };

    await adminDb.collection("orders").add(orderDoc);

    return NextResponse.json({ success: true, message: "Payment verified and order saved" });
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Razorpay verification failed:", error);
    }
    return NextResponse.json(
      { error: error.message || "Unable to verify payment" },
      { status: 500 }
    );
  }
}
