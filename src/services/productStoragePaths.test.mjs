import { describe, expect, it } from "vitest";
import { buildProductStoragePath, buildProductAssetFileName } from "./productStoragePaths.mjs";

describe("product storage path helpers", () => {
  it("builds thumbnail storage paths", () => {
    const thumbnailPath = buildProductStoragePath({
      categorySlug: "Shoes",
      subCategorySlug: "Running Shoes",
      productSlug: "Nike Air Zoom Pegasus 41",
      assetType: "thumbnail",
    });

    expect(thumbnailPath).toBe("products/shoes/running-shoes/nike-air-zoom-pegasus-41/thumbnail");
  });

  it("builds gallery storage paths", () => {
    const galleryPath = buildProductStoragePath({
      categorySlug: "Shoes",
      subCategorySlug: "Running Shoes",
      productSlug: "Nike Air Zoom Pegasus 41",
      assetType: "gallery",
    });

    expect(galleryPath).toBe("products/shoes/running-shoes/nike-air-zoom-pegasus-41/gallery");
  });

  it("builds color storage paths", () => {
    const colorPath = buildProductStoragePath({
      categorySlug: "Shoes",
      subCategorySlug: "Running Shoes",
      productSlug: "Nike Air Zoom Pegasus 41",
      colorName: "Black",
      assetType: "color",
    });

    expect(colorPath).toBe("products/shoes/running-shoes/nike-air-zoom-pegasus-41/colors/black");
  });

  it("builds asset file names", () => {
    expect(buildProductAssetFileName("thumbnail")).toBe("thumbnail.jpg");
    expect(buildProductAssetFileName("gallery", "photo.png", 2)).toBe("03.png");
  });
});
