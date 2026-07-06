"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { getDocument, setDocument, updateDocument } from "@/lib/firestore";
import { APP_CONFIG } from "@/constants/appConfig";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    let isMounted = true;

    const loadCartData = async () => {
      if (user) {
        try {
          setLoading(true);
          const cartData = await getDocument(APP_CONFIG.firebase.collections.cart, user.uid);
          if (isMounted) {
            setCart(cartData?.items || []);
          }
        } catch (error) {
          if (isMounted) {
            setCart([]);
          }
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      } else {
        const localCart = localStorage.getItem("cart");
        if (isMounted) {
          setCart(localCart ? JSON.parse(localCart) : []);
        }
      }
    };

    loadCartData();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const saveCart = useCallback(async (items) => {
    if (user) {
      await setDocument(APP_CONFIG.firebase.collections.cart, user.uid, { items });
    } else {
      localStorage.setItem("cart", JSON.stringify(items));
    }
  }, [user]);

  const addToCart = async (product, quantity = 1, size, color) => {
    try {
      setCart((prevCart) => {
        const existingItem = prevCart.find(
          (item) => item.id === product.id && item.size === size && item.color === color
        );

        let newCart;
        if (existingItem) {
          newCart = prevCart.map((item) =>
            item.id === product.id && item.size === size && item.color === color
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          newCart = [
            ...prevCart,
            {
              id: product.id,
              name: product.name,
              price: product.price,
              comparePrice: product.comparePrice,
              image: product.images?.[0] || "",
              size,
              color,
              quantity,
              stock: product.stock,
            },
          ];
        }

        saveCart(newCart);
        return newCart;
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const removeFromCart = async (productId, size, color) => {
    try {
      setCart((prevCart) => {
        const newCart = prevCart.filter(
          (item) => !(item.id === productId && item.size === size && item.color === color)
        );
        saveCart(newCart);
        return newCart;
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateQuantity = async (productId, size, color, quantity) => {
    if (quantity < 1) {
      return removeFromCart(productId, size, color);
    }

    try {
      setCart((prevCart) => {
        const newCart = prevCart.map((item) =>
          item.id === productId && item.size === size && item.color === color
            ? { ...item, quantity }
            : item
        );
        saveCart(newCart);
        return newCart;
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const clearCart = async () => {
    try {
      setCart([]);
      if (user) {
        await setDocument(APP_CONFIG.firebase.collections.cart, user.uid, { items: [] });
      } else {
        localStorage.removeItem("cart");
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  const getCartItems = () => {
    return cart;
  };

  const value = {
    cart,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    getCartItems,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export default CartContext;
