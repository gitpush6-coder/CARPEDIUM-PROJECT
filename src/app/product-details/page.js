"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, limit, query } from "firebase/firestore";
import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import ProductDetails from "@/components/ProductDetails";
import RelatedProducts from "@/components/RelatedProducts";
import Footer from "@/components/Footer";
import { db } from "@/lib/firebase";

export default function Page() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadFirstProduct = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, "products"), limit(1)));
        if (!isMounted) return;

        if (!snapshot.empty) {
          const doc = snapshot.docs[0];
          setProduct({ id: doc.id, ...doc.data() });
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Unable to load product:", error);
        if (isMounted) setProduct(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadFirstProduct();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <Navbar />
      <main style={{ flex: 1 }}>
        {loading ? (
          <div style={{ padding: "32px" }}>Loading product...</div>
        ) : (
          <>
            <ProductDetails product={product} />
            <RelatedProducts currentProduct={product} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
