import HomeBanner from "@/components/website/home/HomeBanner";
import ProductsGrid from "@/components/website/products/Products";
import { APP_CONFIG } from "@/constants/appConfig";

export async function generateMetadata({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const category = resolvedSearchParams?.category || "";
  const query = resolvedSearchParams?.search || "";

  const title = query ? `Search results for “${query}”` : category ? `Shop ${category}` : "Shop CARPE DIEM";
  const description = query
    ? `Browse CARPE DIEM products matching “${query}”. Premium T-shirts, oversized pieces, and custom apparel.`
    : "Shop CARPE DIEM for premium T-shirts, oversized essentials, and custom printed apparel.";

  return {
    title,
    description,
    alternates: { canonical: "/products" },
    openGraph: {
      title,
      description,
      url: `${APP_CONFIG.url}/products`,
      images: [{ url: "/images/image.png", width: 1200, height: 630, alt: "CARPE DIEM products" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/image.png"],
    },
  };
}

export default async function ProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const selectedCategoryValue = resolvedSearchParams?.category || "";
  const searchQuery = resolvedSearchParams?.search || "";

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <HomeBanner page="products" />
      <main style={{ flex: 1 }}>
        <ProductsGrid selectedCategoryValue={selectedCategoryValue} searchQuery={searchQuery} />
      </main>
    </div>
  );
}
