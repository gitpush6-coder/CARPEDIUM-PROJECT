import Link from "next/link";
import Header from "@/components/website/layout/Header";
import Footer from "@/components/website/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main style={{ minHeight: "520px", display: "grid", placeItems: "center", textAlign: "center", padding: "48px 20px", fontFamily: "Times New Roman, serif" }}>
        <div>
          <h1 style={{ fontSize: "42px", marginBottom: "12px" }}>Page not found</h1>
          <p style={{ color: "#666666", marginBottom: "24px" }}>The page you are looking for may have moved or is no longer available.</p>
          <Link href="/products" style={{ display: "inline-flex", minHeight: "42px", alignItems: "center", padding: "0 18px", background: "#111111", color: "#ffffff" }}>
            Continue shopping
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
