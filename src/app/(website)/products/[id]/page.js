"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import ProductDetails from "@/components/website/products/ProductDetails";
import RelatedProducts from "@/components/website/products/RelatedProducts";
import { db } from "@/lib/firebase";
import { APP_CONFIG } from "@/constants/appConfig";

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    const loadProduct = async () => {
      setLoading(true);

      try {
        const productSnapshot = await getDoc(doc(db, "products", id));

        if (!isMounted) return;

        setProduct(
          productSnapshot.exists()
            ? {
                id: productSnapshot.id,
                ...productSnapshot.data(),
              }
            : null
        );
      } catch (error) {
        console.error("Unable to load product:", error);
        if (isMounted) setProduct(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const metadata = useMemo(() => {
    if (!product) return null;
    const productName = product.name || product.title || "Product";
    const productDescription = product.description || "Premium apparel from CARPE DIEM.";
    const productImage = Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : product.image || product.thumbnail || "/images/image.png";
    const canonical = `${APP_CONFIG.url}/products/${product.id}`;

    return {
      title: productName,
      description: productDescription.slice(0, 155),
      canonical,
      openGraph: {
        title: productName,
        description: productDescription.slice(0, 155),
        url: canonical,
        images: [{ url: productImage, width: 1200, height: 630, alt: productName }],
      },
      twitter: {
        card: "summary_large_image",
        title: productName,
        description: productDescription.slice(0, 155),
        images: [productImage],
      },
    };
  }, [product]);

  useEffect(() => {
    if (!metadata) return;
    document.title = metadata.title;
    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) {
      descriptionTag.setAttribute("content", metadata.description);
    }
  }, [metadata]);

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <main style={{ flex: 1, padding: "32px" }}>Loading product...</main>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <main style={{ flex: 1 }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: product?.name || product?.title || "CARPE DIEM Product",
              description: product?.description || "Premium apparel from CARPE DIEM.",
              image: product?.images || [product?.image || product?.thumbnail || "/images/image.png"],
              brand: { "@type": "Brand", name: "CARPE DIEM" },
              url: `${APP_CONFIG.url}/products/${product?.id}`,
              offers: {
                "@type": "Offer",
                availability: "https://schema.org/InStock",
                price: product?.price || 0,
                priceCurrency: "INR",
                url: `${APP_CONFIG.url}/products/${product?.id}`,
              },
            }),
          }}
        />
        <ProductDetails product={product} />
        <RelatedProducts currentProduct={product} />
      </main>
    </div>
  );
}
