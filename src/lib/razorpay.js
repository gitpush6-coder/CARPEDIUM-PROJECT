import crypto from "crypto";

const createRazorpayInstance = () => {
    if (typeof window !== "undefined") {
        return null;
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        throw new Error("Razorpay credentials are not configured.");
    }

    const Razorpay = require("razorpay");

    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
};

export const createRazorpayOrder = async ({ amount, currency = "INR", receipt, notes = {} }) => {
    const razorpay = createRazorpayInstance();

    if (!razorpay) {
        throw new Error("Razorpay can only be used on the server.");
    }


    return razorpay.orders.create({
        amount: Math.round(amount * 100),
        currency,
        receipt,
        notes,
    });
};

export const verifyRazorpaySignature = ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
        .update(body)
        .digest("hex");

    return expectedSignature === razorpay_signature;
};
