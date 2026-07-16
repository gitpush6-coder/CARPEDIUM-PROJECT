"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";
import ProductCard from "./ProductCard";
import AuthPopup from "@/components/shared/AuthPopup";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";

const ITEMS_PER_PAGE = 4;
const MAX_ITEMS = 12;

const normalize = (value) => String(value || "").trim().toLowerCase();

export default function RelatedProducts({ currentProduct }) {
  const { isMax768, isMax480 } = useViewportFlags();
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [firestoreProducts, setFirestoreProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [pendingWishlistProduct, setPendingWishlistProduct] = useState(null);
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);

  useEffect(() => {
    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setFirestoreProducts(snapshot.docs.map((productDocument) => ({ id: productDocument.id, ...productDocument.data() })));
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load related products:", error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeProducts();
    };
  }, []);

  const currentCategoryValues = useMemo(
    () => [currentProduct?.categoryId, currentProduct?.categorySlug, currentProduct?.category].filter(Boolean).map(normalize),
    [currentProduct?.categoryId, currentProduct?.categorySlug, currentProduct?.category]
  );

  const relatedProducts = useMemo(
    () =>
      firestoreProducts
        .filter((product) => {
          if (!currentProduct || product.id === currentProduct.id) return false;
          const productCategoryValues = [product.categoryId, product.categorySlug, product.category].filter(Boolean).map(normalize);
          const isSameCategory = currentCategoryValues.some((categoryValue) => productCategoryValues.includes(categoryValue));
          return isSameCategory;
        })
        .slice(0, MAX_ITEMS),
    [firestoreProducts, currentProduct, currentCategoryValues]
  );

  const displayProducts = useMemo(() => [...relatedProducts], [relatedProducts]);
  const totalPages = Math.max(1, Math.ceil(displayProducts.length / ITEMS_PER_PAGE));
  const visiblePage = Math.min(currentPage, totalPages - 1);
  const visibleProducts = displayProducts.slice(visiblePage * ITEMS_PER_PAGE, visiblePage * ITEMS_PER_PAGE + ITEMS_PER_PAGE);
  const isFirstPage = visiblePage === 0;
  const isLastPage = visiblePage === totalPages - 1;

  const goToNextPage = () => {
    setDirection(1);
    setCurrentPage((page) => Math.min(page + 1, totalPages - 1));
  };

  const goToPreviousPage = () => {
    setDirection(-1);
    setCurrentPage((page) => Math.max(page - 1, 0));
  };

  const handleWishlistToggle = (product) => {
    if (!user) {
      setPendingWishlistProduct(product);
      setIsAuthPopupOpen(true);
      return;
    }
    toggleWishlist(product);
  };

  const handleAuthSuccess = () => {
    if (pendingWishlistProduct) {
      toggleWishlist(pendingWishlistProduct);
      setPendingWishlistProduct(null);
    }
  };

  if (!currentProduct || loading) return null;

  return (
    <section style={{ maxWidth: "1280px", margin: "56px auto 0", padding: `0 ${isMax768 ? "18px" : "24px"}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "20px", marginBottom: "20px" }}>
        <div style={{ fontSize: "14px", fontFamily: "Times New Roman, serif", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px", color: "#111111" }}>
          Related Products
        </div>
        {displayProducts.length > ITEMS_PER_PAGE && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <button type="button" aria-label="Previous products" onClick={goToPreviousPage} disabled={isFirstPage} style={{ width: "44px", height: "44px", border: "1px solid #d4d4cc", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", cursor: isFirstPage ? "default" : "pointer", opacity: isFirstPage ? 0.5 : 1 }}>
              <HiOutlineChevronLeft size={20} color="#111111" />
            </button>
            <button type="button" aria-label="Next products" onClick={goToNextPage} disabled={isLastPage} style={{ width: "44px", height: "44px", border: "1px solid #d4d4cc", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", cursor: isLastPage ? "default" : "pointer", opacity: isLastPage ? 0.5 : 1 }}>
              <HiOutlineChevronRight size={20} color="#111111" />
            </button>
          </div>
        )}
      </div>

      <div style={{ position: "relative", overflow: "hidden" }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={visiblePage}
            initial={{ x: direction * 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -30, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            style={{
              display: "grid",
              gridTemplateColumns: isMax480 ? "1fr" : isMax768 ? "repeat(2, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))",
              gap: isMax768 ? "18px" : "24px",
            }}
          >
            {visibleProducts.map((product) => {
              const cardProduct = {
                ...product,
                id: product.id,
                name: product.name || product.title || "Untitled product",
                images: [product.thumbnail || product.image || product.galleryImages?.[0] || product.images?.[0] || ""].filter(Boolean),
                price: Number(product.salePrice ?? product.price ?? 0),
                comparePrice: product.comparePrice ?? product.price ?? null,
              };
              return (
                <div key={product.id} style={{ width: "100%" }}>
                  <ProductCard product={cardProduct} onWishlistToggle={handleWishlistToggle} isWishlisted={isInWishlist(product.id)} />
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <AuthPopup isOpen={isAuthPopupOpen} onClose={() => { setIsAuthPopupOpen(false); setPendingWishlistProduct(null); }} onAuthenticated={handleAuthSuccess} />
    </section>
  );
}
