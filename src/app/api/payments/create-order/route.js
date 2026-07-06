import { NextResponse } from "next/server";
import { createRazorpayOrder } from "@/lib/razorpay";

export async function POST(request) {
  try {
    const { amount, notes } = await request.json();

    if (!amount || Number(amount) <= 0) {
      return NextResponse.json(
        { error: "A valid amount is required" },
        { status: 400 }
      );
    }

    // Fixed short receipt
    const receipt = `ORD${Date.now()}`;

    const order = await createRazorpayOrder({
      amount: Number(amount),
      currency: "INR",
      receipt,
      notes: notes || {},
    });

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Razorpay order creation failed:", error);
    }

    return NextResponse.json(
      {
        error: error.message || "Unable to create Razorpay order",
      },
      { status: 500 }
    );
  }
}