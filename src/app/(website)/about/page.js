import { APP_CONFIG } from "@/constants/appConfig";

export const metadata = {
  title: "About CARPE DIEM",
  description: "Learn about CARPE DIEM, our premium clothing collections, and custom printing services for teams, creators, events, and businesses.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About CARPE DIEM Clothing",
    description: "Premium everyday clothing and custom printing services for teams, creators, events, and businesses.",
    url: `${APP_CONFIG.url}/about`,
    images: [{ url: "/images/image.png", width: 1200, height: 630, alt: "About CARPE DIEM" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About CARPE DIEM Clothing",
    description: "Premium everyday clothing and custom printing services for teams, creators, events, and businesses.",
    images: ["/images/image.png"],
  },
};

export default function AboutPage() {
  return (
    <main style={{ width: "min(960px, calc(100% - 32px))", margin: "0 auto", padding: "56px 0 84px", fontFamily: "Times New Roman, serif", lineHeight: 1.75 }}>
      <h1 style={{ fontSize: "40px", marginBottom: "16px" }}>About CARPE DIEM</h1>
      <p>
        CARPE DIEM creates everyday clothing with a focus on premium blanks, clean fits, and custom printing for teams, creators, events, and businesses.
      </p>
      <p>
        Our catalog centers on T-shirts, oversized T-shirts, and made-to-order custom apparel. Each product page and custom quote request is connected to the same Firestore-backed operations panel, so the storefront and admin team work from one live source of truth.
      </p>
    </main>
  );
}