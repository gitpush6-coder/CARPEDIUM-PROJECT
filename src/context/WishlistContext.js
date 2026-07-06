"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { getDocument, setDocument, updateDocument } from "@/lib/firestore";
import { APP_CONFIG } from "@/constants/appConfig";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    let isMounted = true;

    const loadWishlistData = async () => {
      if (user) {
        try {
          setLoading(true);
          const wishlistData = await getDocument(APP_CONFIG.firebase.collections.wishlist, user.uid);
          if (isMounted) {
            setWishlist(wishlistData?.items || []);
          }
        } catch (error) {
          if (isMounted) {
            setWishlist([]);
          }
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      } else {
        const localWishlist = localStorage.getItem("wishlist");
        if (isMounted) {
          setWishlist(localWishlist ? JSON.parse(localWishlist) : []);
        }
      }
    };

    loadWishlistData();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const saveWishlist = useCallback(async (items) => {
    if (user) {
      await setDocument(APP_CONFIG.firebase.collections.wishlist, user.uid, { items });
    } else {
      localStorage.setItem("wishlist", JSON.stringify(items));
    }
  }, [user]);

  const addToWishlist = async (product) => {
    try {
      setWishlist((prevWishlist) => {
        const exists = prevWishlist.some((item) => item.id === product.id);
        
        if (exists) {
          return prevWishlist;
        }

        const newWishlist = [
          ...prevWishlist,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            comparePrice: product.comparePrice,
            image: product.images?.[0] || "",
            addedAt: new Date().toISOString(),
          },
        ];

        saveWishlist(newWishlist);
        return newWishlist;
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      setWishlist((prevWishlist) => {
        const newWishlist = prevWishlist.filter((item) => item.id !== productId);
        saveWishlist(newWishlist);
        return newWishlist;
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.id === productId);
  };

  const toggleWishlist = async (product) => {
    if (isInWishlist(product.id)) {
      return await removeFromWishlist(product.id);
    } else {
      return await addToWishlist(product);
    }
  };

  const clearWishlist = async () => {
    try {
      setWishlist([]);
      if (user) {
        await setDocument(APP_CONFIG.firebase.collections.wishlist, user.uid, { items: [] });
      } else {
        localStorage.removeItem("wishlist");
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getWishlistCount = () => {
    return wishlist.length;
  };

  const getWishlistItems = () => {
    return wishlist;
  };

  const value = {
    wishlist,
    loading,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    toggleWishlist,
    clearWishlist,
    getWishlistCount,
    getWishlistItems,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};

export default WishlistContext;
