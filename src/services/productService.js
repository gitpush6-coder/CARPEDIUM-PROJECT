import { APP_CONFIG } from "@/constants/appConfig";
import { getDocument, getCollection, createDocument, updateDocument, deleteDocument, queryDocuments } from "@/lib/firestore";

const COLLECTION_NAME = APP_CONFIG.firebase.collections.products;

export const getProductById = async (productId) => {
  return await getDocument(COLLECTION_NAME, productId);
};

export const getProducts = async (options = {}) => {
  const { categoryId, limit: limitCount, lastDoc, searchQuery, sortBy = "createdAt", sortOrder = "desc" } = options;
  
  const queries = [];
  
  if (categoryId) {
    queries.push({ type: "where", field: "categoryId", operator: "==", value: categoryId });
  }
  
  if (searchQuery) {
    queries.push({ type: "where", field: "name", operator: ">=", value: searchQuery });
    queries.push({ type: "where", field: "name", operator: "<=", value: searchQuery + "\uf8ff" });
  }
  
  queries.push({ type: "where", field: "isActive", operator: "==", value: true });
  queries.push({ type: "orderBy", field: sortBy, direction: sortOrder });
  
  if (limitCount) {
    queries.push({ type: "limit", value: limitCount });
  }
  
  if (lastDoc) {
    queries.push({ type: "startAfter", value: lastDoc });
  }
  
  return await queryDocuments(COLLECTION_NAME, queries);
};

export const getAllProducts = async (options = {}) => {
  return await getCollection(COLLECTION_NAME, {
    orderBy: { field: options.sortBy || "createdAt", direction: options.sortOrder || "desc" },
    limit: options.limit,
  });
};

export const getFeaturedProducts = async (limit = 8) => {
  return await getCollection(COLLECTION_NAME, {
    where: { field: "isFeatured", operator: "==", value: true },
    orderBy: { field: "order", direction: "asc" },
    limit,
  });
};

export const getNewArrivals = async (limit = 8) => {
  return await getCollection(COLLECTION_NAME, {
    where: { field: "isNew", operator: "==", value: true },
    orderBy: { field: "createdAt", direction: "desc" },
    limit,
  });
};

export const getBestSellers = async (limit = 8) => {
  return await getCollection(COLLECTION_NAME, {
    where: { field: "isBestSeller", operator: "==", value: true },
    orderBy: { field: "soldCount", direction: "desc" },
    limit,
  });
};

export const getRelatedProducts = async (productId, categoryId, limit = 4) => {
  const products = await getCollection(COLLECTION_NAME, {
    where: { field: "categoryId", operator: "==", value: categoryId },
    limit: limit + 1,
  });
  
  return products.filter((p) => p.id !== productId).slice(0, limit);
};

export const createProduct = async (productData) => {
  const product = {
    name: productData.name,
    slug: productData.slug || productData.name.toLowerCase().replace(/\s+/g, "-"),
    description: productData.description || "",
    price: Number(productData.price) || 0,
    comparePrice: Number(productData.comparePrice) || null,
    categoryId: productData.categoryId || null,
    images: productData.images || [],
    sizes: productData.sizes || [],
    colors: productData.colors || [],
    stock: Number(productData.stock) || 0,
    isActive: productData.isActive !== undefined ? productData.isActive : true,
    isFeatured: productData.isFeatured || false,
    isNew: productData.isNew || false,
    isBestSeller: productData.isBestSeller || false,
    order: productData.order || 0,
    soldCount: 0,
    tags: productData.tags || [],
    metadata: productData.metadata || {},
  };
  return await createDocument(COLLECTION_NAME, product);
};

export const updateProduct = async (productId, productData) => {
  const updateData = {};
  
  const allowedFields = [
    "name", "slug", "description", "price", "comparePrice", 
    "categoryId", "images", "sizes", "colors", "stock", 
    "isActive", "isFeatured", "isNew", "isBestSeller", 
    "order", "soldCount", "tags", "metadata"
  ];
  
  allowedFields.forEach((field) => {
    if (productData[field] !== undefined) {
      updateData[field] = productData[field];
    }
  });

  return await updateDocument(COLLECTION_NAME, productId, updateData);
};

export const deleteProduct = async (productId) => {
  return await deleteDocument(COLLECTION_NAME, productId);
};

export const getProductBySlug = async (slug) => {
  const products = await getCollection(COLLECTION_NAME, {
    where: { field: "slug", operator: "==", value: slug },
    limit: 1,
  });
  return products.length > 0 ? products[0] : null;
};

export const searchProducts = async (searchTerm, options = {}) => {
  const { limit = 20, categoryId } = options;
  
  const queries = [
    { type: "where", field: "name", operator: ">=", value: searchTerm },
    { type: "where", field: "name", operator: "<=", value: searchTerm + "\uf8ff" },
    { type: "where", field: "isActive", operator: "==", value: true },
    { type: "orderBy", field: "name", direction: "asc" },
    { type: "limit", value: limit },
  ];
  
  if (categoryId) {
    queries.splice(2, 0, { type: "where", field: "categoryId", operator: "==", value: categoryId });
  }
  
  return await queryDocuments(COLLECTION_NAME, queries);
};

export const updateStock = async (productId, quantity) => {
  const product = await getProductById(productId);
  if (!product) throw new Error("Product not found");
  
  return await updateProduct(productId, {
    stock: Math.max(0, product.stock - quantity),
    soldCount: (product.soldCount || 0) + quantity,
  });
};

const productService = {
  getProductById,
  getProducts,
  getAllProducts,
  getFeaturedProducts,
  getNewArrivals,
  getBestSellers,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductBySlug,
  searchProducts,
  updateStock,
};

export default productService;
