import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import RegisterForm from "@/components/RegisterForm";
import Footer from "@/components/Footer";

export default function RegisterPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <Navbar />
      <main style={{ flex: 1 }}>
        <RegisterForm />
      </main>
      <Footer />
    </div>
  );
}
