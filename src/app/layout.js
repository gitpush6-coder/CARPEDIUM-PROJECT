import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { APP_CONFIG } from "@/constants/appConfig";

export const metadata = {
  metadataBase: new URL(APP_CONFIG.url),
  title: {
    default: "CARPE DIEM Clothing",
    template: "%s | CARPE DIEM",
  },
  description: "Premium T-shirts, oversized T-shirts, and custom printed apparel from CARPE DIEM.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: APP_CONFIG.url,
    siteName: "CARPE DIEM Clothing",
    title: "CARPE DIEM Clothing",
    description: "Shop premium everyday clothing and request custom printing quotes.",
    images: [{ url: "/images/image.png", width: 1200, height: 630, alt: "CARPE DIEM Clothing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CARPE DIEM Clothing",
    description: "Premium T-shirts, oversized T-shirts, and custom printed apparel.",
    images: ["/images/image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ rel: "icon", url: "/images/image.png" }],
    shortcut: [{ rel: "shortcut icon", url: "/images/image.png" }],
    apple: [{ rel: "apple-touch-icon", url: "/images/image.png" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      style={{
        height: "100%",
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
      }}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ClothingStore",
              name: "CARPE DIEM Clothing",
              url: APP_CONFIG.url,
              description: "Premium T-shirts, oversized T-shirts, and custom printed apparel.",
            }),
          }}
        />
      </head>
      <body
        style={{
          minHeight: "100vh",
          margin: 0,
          overflowX: "hidden",
          backgroundColor: "#ffffff",
        }}
      >
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>{children}</WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
