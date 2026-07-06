import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import WishlistPage from "@/components/WishlistPage";
import Footer from "@/components/Footer";

export default function WishlistRoute() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <Navbar />
      <main style={{ flex: 1 }}>
        <WishlistPage />
      </main>
      <Footer />
    </div>
  );
}
