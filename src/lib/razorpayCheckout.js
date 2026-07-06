export const loadRazorpayCheckout = () =>
  new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Razorpay can only be loaded in the browser."));
      return;
    }

    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error("Unable to load Razorpay Checkout."));
    document.body.appendChild(script);
  });

export const openRazorpayCheckout = async ({
  key,
  amount,
  name,
  description,
  orderId,
  prefill,
  onSuccess,
  onFailure,
}) => {
  const Razorpay = await loadRazorpayCheckout();

  const options = {
    key,
    amount: Math.round(amount * 100),
    currency: "INR",
    name,
    description,
    order_id: orderId,
    handler: onSuccess,
    prefill,
    theme: { color: "#000000" },
    modal: {
      ondismiss: () => onFailure?.("Payment cancelled by user."),
    },
  };

  const razorpayInstance = new Razorpay(options);
  razorpayInstance.open();
};
