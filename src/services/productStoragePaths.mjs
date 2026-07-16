const normalizeStorageSegment = (value = "", fallback = "item") => {
  const normalized = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized || fallback;
};

export const buildProductStoragePath = ({
  categorySlug,
  subCategorySlug,
  productSlug,
  colorName,
  assetType = "base",
} = {}) => {
  const basePath = [
    "products",
    normalizeStorageSegment(categorySlug, "category"),
    normalizeStorageSegment(subCategorySlug, "subcategory"),
    normalizeStorageSegment(productSlug, "product"),
  ]
    .filter(Boolean)
    .join("/");

  if (assetType === "thumbnail") {
    return `${basePath}/thumbnail`;
  }

  if (assetType === "gallery") {
    return `${basePath}/gallery`;
  }

  if (assetType === "color") {
    return `${basePath}/colors/${normalizeStorageSegment(colorName, "color")}`;
  }

  return basePath;
};

export const buildProductAssetFileName = (assetType, fileName = "", index = 0) => {
  if (assetType === "thumbnail") {
    return "thumbnail.jpg";
  }

  if (assetType === "gallery" || assetType === "color") {
    const extension = fileName.includes(".")
      ? fileName.slice(fileName.lastIndexOf("."))
      : ".jpg";

    return `${String(index + 1).padStart(2, "0")}${extension}`;
  }

  return `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "")}`;
};

export default buildProductStoragePath;
