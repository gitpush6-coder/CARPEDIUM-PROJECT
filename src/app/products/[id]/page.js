"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import ProductDetails from "@/components/ProductDetails";
import RelatedProducts from "@/components/RelatedProducts";
import Footer from "@/components/Footer";
import { db } from "@/lib/firebase";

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

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Header />
        <Navbar />
        <main style={{ flex: 1, padding: "32px" }}>Loading product...</main>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <Navbar />
      <main style={{ flex: 1 }}>
        <ProductDetails product={product} />
        <RelatedProducts currentProduct={product} />
      </main>
      <Footer />
    </div>
  );
}
