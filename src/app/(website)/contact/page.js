import ContactForm from "@/components/website/contact/ContactForm";
import { APP_CONFIG } from "@/constants/appConfig";

export const metadata = {
  title: "Contact CARPE DIEM",
  description: "Get in touch with CARPE DIEM for product questions, orders, or custom printing requests.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact CARPE DIEM",
    description: "Reach out for product questions, order support, and custom printing inquiries.",
    url: `${APP_CONFIG.url}/contact`,
    images: [{ url: "/images/image.png", width: 1200, height: 630, alt: "Contact CARPE DIEM" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact CARPE DIEM",
    description: "Reach out for product questions, order support, and custom printing inquiries.",
    images: ["/images/image.png"],
  },
};

export default function ContactPage() {
  return <ContactForm />;
}
