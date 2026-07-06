import { storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

export const uploadFile = async (file, path, options = {}) => {
  try {
    const { maxSize = 5 * 1024 * 1024, allowedTypes = ["image/jpeg", "image/png", "image/webp"] } = options;
    
    if (!file) {
      throw new Error("No file provided");
    }
    
    if (file.size > maxSize) {
      throw new Error(`File size exceeds maximum limit of ${maxSize / 1024 / 1024}MB`);
    }
    
    if (!allowedTypes.includes(file.type)) {
      throw new Error(`File type ${file.type} is not allowed`);
    }
    
    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "")}`;
    const storageRef = ref(storage, `${path}/${fileName}`);
    
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return {
      url: downloadURL,
      path: snapshot.ref.fullPath,
      name: fileName,
      size: file.size,
      type: file.type,
    };
  } catch (error) {
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

export const uploadMultipleFiles = async (files, path, options = {}) => {
  const uploadPromises = files.map((file) => uploadFile(file, path, options));
  return await Promise.all(uploadPromises);
};

export const deleteFile = async (filePath) => {
  try {
    const fileRef = ref(storage, filePath);
    await deleteObject(fileRef);
    return { success: true, path: filePath };
  } catch (error) {
    throw new Error(`Failed to delete file: ${error.message}`);
  }
};

export const deleteMultipleFiles = async (filePaths) => {
  const deletePromises = filePaths.map((path) => deleteFile(path));
  return await Promise.all(deletePromises);
};

export const uploadImage = async (file, folder = "images") => {
  return await uploadFile(file, folder, {
    maxSize: 5 * 1024 * 1024,
    allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  });
};

export const uploadProductImage = async (file, productId) => {
  return await uploadImage(file, `products/${productId}`);
};

export const uploadCategoryImage = async (file, categoryId) => {
  return await uploadImage(file, `categories/${categoryId}`);
};

export const uploadBannerImage = async (file, bannerId) => {
  return await uploadImage(file, `banners/${bannerId}`);
};

export const getUserImageURL = (userId) => {
  const storageRef = ref(storage, `users/${userId}/profile`);
  return getDownloadURL(storageRef).catch(() => null);
};

const uploadService = {
  uploadFile,
  uploadMultipleFiles,
  deleteFile,
  deleteMultipleFiles,
  uploadImage,
  uploadProductImage,
  uploadCategoryImage,
  uploadBannerImage,
  getUserImageURL,
};

export default uploadService;
