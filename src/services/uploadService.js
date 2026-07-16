import { storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { buildProductStoragePath, buildProductAssetFileName } from "@/services/productStoragePaths.mjs";

export { buildProductStoragePath } from "@/services/productStoragePaths.mjs";

const buildAssetFileName = (assetType, fileName = "", index = 0) => {
  if (assetType === "thumbnail") {
    return "thumbnail.jpg";
  }

  if (assetType === "gallery" || assetType === "color") {
    const extension = fileName.includes(".")
      ? fileName.slice(fileName.lastIndexOf("."))
      : ".jpg";

    return `${String(index + 1).padStart(2, "0")}${extension}`;
  }

  return buildProductAssetFileName(assetType, fileName, index);
};

export const uploadFile = async (file, path, options = {}) => {
  try {
    const {
      maxSize = 5 * 1024 * 1024,
      allowedTypes = ["image/jpeg", "image/png", "image/webp"],
      assetType = "thumbnail",
      index = 0,
      fileName,
    } = options;

    if (!file) {
      throw new Error("No file provided");
    }

    if (file.size > maxSize) {
      throw new Error(`File size exceeds maximum limit of ${maxSize / 1024 / 1024}MB`);
    }

    if (!allowedTypes.includes(file.type)) {
      throw new Error(`File type ${file.type} is not allowed`);
    }

    const targetFileName = fileName || buildAssetFileName(assetType, file.name, index);
    const storagePath = options.storagePath || path;
    const storageRef = ref(storage, `${storagePath}/${targetFileName}`);

    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);

    return {
      url: downloadURL,
      path: snapshot.ref.fullPath,
      name: targetFileName,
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
  const storagePath = typeof folder === "string"
    ? buildProductStoragePath({
        categorySlug: "images",
        subCategorySlug: folder,
        productSlug: "image",
        assetType: "thumbnail",
      })
    : buildProductStoragePath({
        categorySlug: folder?.categorySlug || "images",
        subCategorySlug: folder?.subCategorySlug || folder?.categorySlug || "image",
        productSlug: folder?.productSlug || "image",
        colorName: folder?.colorName,
        assetType: folder?.assetType || "thumbnail",
      });

  return await uploadFile(file, storagePath, {
    maxSize: 5 * 1024 * 1024,
    allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    assetType: typeof folder === "string" ? "thumbnail" : folder?.assetType || "thumbnail",
    fileName: typeof folder === "string" ? "thumbnail.jpg" : folder?.fileName || undefined,
    index: typeof folder === "string" ? 0 : folder?.index || 0,
  });
};

export const uploadProductImageAsset = async (
  file,
  {
    categorySlug,
    subCategorySlug,
    productSlug,
    colorName,
    assetType = "thumbnail",
    fileName,
    index = 0,
  } = {}
) => {
  const storagePath = buildProductStoragePath({
    categorySlug,
    subCategorySlug,
    productSlug,
    colorName,
    assetType,
  });

  const targetFileName = fileName || buildAssetFileName(assetType, file?.name || "", index);
  const storageRef = ref(storage, `${storagePath}/${targetFileName}`);

  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);

  return {
    url: downloadURL,
    path: snapshot.ref.fullPath,
    name: targetFileName,
    size: file.size,
    type: file.type,
  };
};

export const uploadProductImage = async (file, productContext = {}) => {
  if (typeof productContext === "string") {
    return uploadProductImageAsset(file, {
      categorySlug: productContext,
      subCategorySlug: "products",
      productSlug: "product",
      assetType: "thumbnail",
    });
  }

  return uploadProductImageAsset(file, {
    categorySlug: productContext.categorySlug,
    subCategorySlug: productContext.subCategorySlug,
    productSlug: productContext.productSlug,
    colorName: productContext.colorName,
    assetType: productContext.assetType || "thumbnail",
    fileName: productContext.fileName,
    index: productContext.index || 0,
  });
};

export const uploadCategoryImage = async (file, categoryId) => {
  return await uploadImage(file, {
    categorySlug: "categories",
    subCategorySlug: categoryId || "category",
    productSlug: "category",
    assetType: "thumbnail",
  });
};

export const uploadBannerImage = async (file, bannerId) => {
  return await uploadImage(file, {
    categorySlug: "banners",
    subCategorySlug: bannerId || "banner",
    productSlug: "banner",
    assetType: "thumbnail",
  });
};

export const getUserImageURL = (userId) => {
  const storagePath = buildProductStoragePath({
    categorySlug: "users",
    subCategorySlug: userId || "user",
    productSlug: "profile",
    assetType: "thumbnail",
  });
  const storageRef = ref(storage, `${storagePath}/thumbnail.jpg`);
  return getDownloadURL(storageRef).catch(() => null);
};

const uploadService = {
  uploadFile,
  uploadMultipleFiles,
  deleteFile,
  deleteMultipleFiles,
  uploadImage,
  uploadProductImage,
  uploadProductImageAsset,
  uploadCategoryImage,
  uploadBannerImage,
  getUserImageURL,
  buildProductStoragePath,
};

export default uploadService;
