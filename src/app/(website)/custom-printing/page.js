import CustomPrintingExperience from "@/components/website/custom-printing/CustomPrintingExperience";
import { APP_CONFIG } from "@/constants/appConfig";

export const metadata = {
  title: "Custom T-Shirt Printing & Apparel",
  description: "Order custom T-shirt printing, oversized T-shirts, cap printing, embroidery, and bulk apparel services from CARPE DIEM.",
  alternates: { canonical: "/custom-printing" },
  openGraph: {
    title: "Custom T-Shirt Printing & Apparel",
    description: "Explore T-shirt printing, oversized T-shirts, cap printing, embroidery, and bulk printing from CARPE DIEM.",
    url: `${APP_CONFIG.url}/custom-printing`,
    images: [{ url: "/images/image.png", width: 1200, height: 630, alt: "Custom printing at CARPE DIEM" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom T-Shirt Printing & Apparel",
    description: "Explore custom T-shirt printing, oversized T-shirts, cap printing, embroidery, and bulk printing services.",
    images: ["/images/image.png"],
  },
};

export default function CustomPrintingPage() {
  return <CustomPrintingExperience />;
}
