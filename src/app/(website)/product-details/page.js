"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { collection, doc, getDoc, getDocs, limit, query } from "firebase/firestore";
import ProductDetails from "@/components/website/products/ProductDetails";
import RelatedProducts from "@/components/website/products/RelatedProducts";
import { db } from "@/lib/firebase";

export default function Page() {
  const searchParams = useSearchParams();
  const productId = searchParams?.get("id") || "";
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadProduct = async () => {
      setLoading(true);

      try {
        if (productId) {
          const productRef = doc(db, "products", productId);
          const productSnapshot = await getDoc(productRef);
          if (!isMounted) return;

          if (productSnapshot.exists()) {
            setProduct({ id: productSnapshot.id, ...productSnapshot.data() });
          } else {
            setProduct(null);
          }
        } else {
          const snapshot = await getDocs(query(collection(db, "products"), limit(1)));
          if (!isMounted) return;

          if (!snapshot.empty) {
            const docItem = snapshot.docs[0];
            setProduct({ id: docItem.id, ...docItem.data() });
          } else {
            setProduct(null);
          }
        }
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
  }, [productId]);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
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
    </div>
  );
}
