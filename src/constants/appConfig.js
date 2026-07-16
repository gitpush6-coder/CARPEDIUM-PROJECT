export const APP_CONFIG = {
  name: "Carpe Diem",
  description: "Carpe Diem storefront and admin dashboard",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  currency: "INR",
  currencySymbol: "₹",
  locale: "en-IN",
  
  pagination: {
    productsPerPage: 12,
    ordersPerPage: 10,
    customersPerPage: 10,
  },
  
  image: {
    maxWidth: 1200,
    quality: 85,
    formats: ["webp", "jpeg"],
  },
  
  firebase: {
    collections: {
      users: "users",
      products: "products",
      categories: "categories",
      brands: "brands",
      orders: "orders",
      cart: "cart",
      wishlist: "wishlist",
      banners: "banners",
      coupons: "coupons",
      discounts: "discounts",
      customPrintingRequests: "customPrintingRequests",
      contactMessages: "contactMessages",
      settings: "settings",
    },
  },
  
  razorpay: {
    currency: "INR",
  },
};

export default APP_CONFIG;
