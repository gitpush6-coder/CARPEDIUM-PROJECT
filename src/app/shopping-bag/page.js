import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import ShoppingBagPage from "@/components/ShoppingBagPage";
import Footer from "@/components/Footer";

export default function ShoppingBagRoute() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <Navbar />
      <main style={{ flex: 1 }}>
        <ShoppingBagPage />
      </main>
      <Footer />
    </div>
  );
}
