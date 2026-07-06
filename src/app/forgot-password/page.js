import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import ForgotPassword from "@/components/ForgotPassword";
import Footer from "@/components/Footer";

export default function ForgotPasswordPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <Navbar />
      <main style={{ flex: 1 }}>
        <ForgotPassword />
      </main>
      <Footer />
    </div>
  );
}
