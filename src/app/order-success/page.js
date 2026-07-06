import Link from "next/link";

export default function OrderSuccessPage() {
  return (
    <main style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: "40px 20px" }}>
      <div style={{ maxWidth: "560px", textAlign: "center" }}>
        <h1 style={{ fontSize: "32px", marginBottom: "12px" }}>Payment successful</h1>
        <p style={{ fontSize: "16px", marginBottom: "24px", color: "#555" }}>
          Your order has been placed successfully. A confirmation has been saved to your account.
        </p>
        <Link
          href="/products"
          style={{ display: "inline-block", padding: "12px 20px", background: "#000", color: "#fff" }}
        >
          Continue shopping
        </Link>
      </div>
    </main>
  );
}
