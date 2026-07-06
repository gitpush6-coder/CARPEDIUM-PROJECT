import { APP_CONFIG } from "@/constants/appConfig";
import { getDocument, getCollection, createDocument, updateDocument, deleteDocument } from "@/lib/firestore";

const COLLECTION_NAME = APP_CONFIG.firebase.collections.categories;

export const getCategoryById = async (categoryId) => {
  return await getDocument(COLLECTION_NAME, categoryId);
};

export const getAllCategories = async (options = {}) => {
  return await getCollection(COLLECTION_NAME, {
    orderBy: { field: "name", direction: "asc" },
    ...options,
  });
};

export const getActiveCategories = async () => {
  return await getCollection(COLLECTION_NAME, {
    where: { field: "isActive", operator: "==", value: true },
    orderBy: { field: "order", direction: "asc" },
  });
};

export const createCategory = async (categoryData) => {
  const category = {
    name: categoryData.name,
    slug: categoryData.slug || categoryData.name.toLowerCase().replace(/\s+/g, "-"),
    description: categoryData.description || "",
    image: categoryData.image || "",
    isActive: categoryData.isActive !== undefined ? categoryData.isActive : true,
    order: categoryData.order || 0,
    parentId: categoryData.parentId || null,
  };
  return await createDocument(COLLECTION_NAME, category);
};

export const updateCategory = async (categoryId, categoryData) => {
  const updateData = {};
  
  if (categoryData.name !== undefined) updateData.name = categoryData.name;
  if (categoryData.slug !== undefined) updateData.slug = categoryData.slug;
  if (categoryData.description !== undefined) updateData.description = categoryData.description;
  if (categoryData.image !== undefined) updateData.image = categoryData.image;
  if (categoryData.isActive !== undefined) updateData.isActive = categoryData.isActive;
  if (categoryData.order !== undefined) updateData.order = categoryData.order;
  if (categoryData.parentId !== undefined) updateData.parentId = categoryData.parentId;

  return await updateDocument(COLLECTION_NAME, categoryId, updateData);
};

export const deleteCategory = async (categoryId) => {
  return await deleteDocument(COLLECTION_NAME, categoryId);
};

export const getCategoryBySlug = async (slug) => {
  const categories = await getCollection(COLLECTION_NAME, {
    where: { field: "slug", operator: "==", value: slug },
    limit: 1,
  });
  return categories.length > 0 ? categories[0] : null;
};

export const getSubCategories = async (parentId) => {
  return await getCollection(COLLECTION_NAME, {
    where: { field: "parentId", operator: "==", value: parentId },
    orderBy: { field: "order", direction: "asc" },
  });
};

const categoryService = {
  getCategoryById,
  getAllCategories,
  getActiveCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryBySlug,
  getSubCategories,
};

export default categoryService;
