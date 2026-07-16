import { NextResponse } from "next/server";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { verifyIdToken } from "@/lib/firebase-admin";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let decoded;
    try {
      decoded = await verifyIdToken(authHeader.replace("Bearer ", "").trim());
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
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
      userId: decoded.uid,
      products: products || [],
      shippingAddress: shippingAddress || {},
      totalAmount: Number(totalAmount) || 0,
      status: "Confirmed",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: "paid",
      paymentMethod,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    await adminDb.runTransaction(async (transaction) => {
      const orderRef = adminDb.collection("orders").doc();
      transaction.set(orderRef, {
        ...orderDoc,
        orderCode: `CD-${orderRef.id.slice(0, 8).toUpperCase()}`,
      });

      (products || []).forEach((item) => {
        if (!item?.id) return;
        const quantity = Math.max(1, Number(item.quantity || 1));
        const productRef = adminDb.collection("products").doc(item.id);
        transaction.update(productRef, {
          stock: FieldValue.increment(-quantity),
          soldCount: FieldValue.increment(quantity),
          updatedAt: Timestamp.now(),
        });
      });
    });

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