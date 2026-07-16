import { NextResponse } from "next/server";
import { createRazorpayOrder } from "@/lib/razorpay";
import { verifyIdToken } from "@/lib/firebase-admin";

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
    const { amount, notes, couponCode } = body;

    if (!amount || Number(amount) <= 0) {
      return NextResponse.json({ error: "A valid amount is required" }, { status: 400 });
    }

    const receipt = `ORD${Date.now()}`;

    const orderNotes = { ...notes, userId: decoded.uid };
    if (couponCode) {
      orderNotes.couponCode = couponCode;
    }

    const order = await createRazorpayOrder({
      amount: Number(amount),
      currency: "INR",
      receipt,
      notes: orderNotes,
    });

    return NextResponse.json({ success: true, order, userId: decoded.uid });
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Razorpay order creation failed:", error);
    }

    return NextResponse.json(
      { error: error.message || "Unable to create Razorpay order" },
      { status: 500 }
    );
  }
}