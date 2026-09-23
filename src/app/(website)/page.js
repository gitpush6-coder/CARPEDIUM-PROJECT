import dynamic from "next/dynamic";
import Hero from "../../components/website/home/Hero";
import HomeBanner from "../../components/website/home/HomeBanner";
import { APP_CONFIG } from "@/constants/appConfig";

export const metadata = {
  title: "CARPE DIEM Clothing",
  description: "Shop premium T-shirts, oversized essentials, and custom printed apparel from CARPE DIEM Clothing.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "CARPE DIEM Clothing",
    description: "Premium T-shirts, oversized essentials, and custom printed apparel from CARPE DIEM Clothing.",
    url: APP_CONFIG.url,
    images: [{ url: "/images/image.png", width: 1200, height: 630, alt: "CARPE DIEM Clothing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CARPE DIEM Clothing",
    description: "Premium T-shirts, oversized essentials, and custom printed apparel from CARPE DIEM Clothing.",
    images: ["/images/image.png"],
  },
};

const ExploreProducts = dynamic(() => import("../../components/website/home/ExploreProducts"), {
  loading: () => <div style={{ height: 40, width: "100%" }} />,
});

const FeaturedSection = dynamic(() => import("../../components/website/home/FeaturedSection"), {
  loading: () => <div style={{ height: 240, width: "100%" }} />,
});

const BestSellers = dynamic(() => import("../../components/website/home/BestSellers"), {
  loading: () => <div style={{ height: 240, width: "100%" }} />,
});

const NewArrivals = dynamic(() => import("../../components/website/home/NewArrivals"), {
  loading: () => <div style={{ height: 240, width: "100%" }} />,
});

const CustomerReviews = dynamic(() => import("../../components/website/home/CustomerReviews"), {
  loading: () => <div style={{ height: 240, width: "100%" }} />,
});

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "CARPE DIEM Clothing",
            url: APP_CONFIG.url,
            logo: `${APP_CONFIG.url}/images/image.png`,
            sameAs: ["https://www.instagram.com"],
            description: "Premium T-shirts, oversized essentials, and custom printed apparel.",
          }),
        }}
      />
      <HomeBanner page="home" />
      <Hero />
      <ExploreProducts />
      <FeaturedSection />
      <BestSellers />
      <NewArrivals />
      <CustomerReviews />
    </>
  );
}
