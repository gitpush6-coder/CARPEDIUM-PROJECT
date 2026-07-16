import { APP_CONFIG } from "@/constants/appConfig";

const staticRoutes = [
  "",
  "/products",
  "/custom-printing",
  "/custom-printing/printed-tshirts",
  "/custom-printing/embroidery",
  "/custom-printing/cap-printing",
  "/custom-printing/custom-clothing",
  "/about",
  "/contact",
  "/size-guide",
  "/login",
  "/register",
  "/wishlist",
  "/shopping-bag",
];

export default async function sitemap() {
  const now = new Date();
  const staticEntries = staticRoutes.map((route) => ({
    url: `${APP_CONFIG.url}${route === "" ? "" : route}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
    return staticEntries;
  }

  try {
    const { collection, getDocs } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase");
    const productsSnapshot = await getDocs(collection(db, "products"));
    const productEntries = productsSnapshot.docs.map((productDoc) => ({
      url: `${APP_CONFIG.url}/products/${productDoc.id}`,
      lastModified: productDoc.data().updatedAt?.toDate?.() || now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticEntries, ...productEntries];
  } catch {
    return staticEntries;
  }
}
