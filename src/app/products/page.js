import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import ProductsGrid from "@/components/ProductsPage";
import Footer from "@/components/Footer";

export default async function ProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const selectedCategoryValue = resolvedSearchParams?.category || "";
  const searchQuery = resolvedSearchParams?.search || "";

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <Navbar />
      <main style={{ flex: 1 }}>
        <ProductsGrid selectedCategoryValue={selectedCategoryValue} searchQuery={searchQuery} />
      </main>
      <Footer />
    </div>
  );
}
