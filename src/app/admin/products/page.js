"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  HiOutlineMagnifyingGlass,
  HiOutlinePlus,
  HiOutlineShoppingBag,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlineArrowPath,
} from "react-icons/hi2";
import { db } from "@/lib/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { deleteObject, ref } from "firebase/storage";

import { storage } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";
import { buildProductStoragePath, uploadProductImageAsset } from "@/services/uploadService";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminToolbar from "@/components/admin/common/AdminToolbar";
import AdminSearch from "@/components/admin/common/AdminSearch";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import EmptyState from "@/components/admin/common/EmptyState";
import LoadingState from "@/components/admin/common/LoadingState";
import DeleteDialog from "@/components/admin/common/DeleteDialog";
import AdminPagination from "@/components/admin/common/AdminPagination";

const formatProductPrice = (price) => {
  if (price === undefined || price === null || price === "") return "—";
  return String(price).startsWith("₹") ? price : `₹${price}`;
};

const getProductStock = (product) => {
  if (product.stock !== undefined && product.stock !== "") return product.stock;

  const variantStocks = (product.variants || [])
    .filter((variant) => variant.stock !== undefined && variant.stock !== "")
    .map((variant) => Number(variant.stock))
    .filter(Number.isFinite);

  return variantStocks.length
    ? variantStocks.reduce((total, stock) => total + stock, 0)
    : "—";
};

const getProductSizes = (product) => {
  if (Array.isArray(product.sizes)) return product.sizes.join(", ");
  if (product.sizes) return product.sizes;

  const sizes = [
    ...new Set((product.variants || []).map((variant) => variant.size).filter(Boolean)),
  ];

  return sizes.length ? sizes.join(", ") : "—";
};

const getProductStorageUrls = (product) => [
  product.thumbnail,
  ...(product.galleryImages || []),
  ...(product.colors || []).flatMap((color) => color.images || []),
].filter(Boolean);

const getProductStorageContext = (productData = {}) => ({
  categorySlug: productData.categorySlug || productData.categoryId || "category",
  subCategorySlug: productData.subCategorySlug || productData.subCategoryId || "subcategory",
  productSlug: productData.slug || productData.name || "product",
});

const createColorImageState = (imageUrls = []) =>
  imageUrls.map((url) => ({
    url,
    preview: url,
    file: null,
    isExisting: true,
  }));

const createEmptyProductData = () => ({
  brand: "",
  name: "",
  slug: "",
  categoryId: "",
  categoryName: "",
  categorySlug: "",
  subCategoryId: "",
  subCategoryName: "",
  subCategorySlug: "",
  price: "",
  salePrice: "",
  thumbnail: "",
  description: "",
  editorsNote: "",
  sizeAndFit: "",
  detailsAndCare: "",
  deliveryAndReturns: "",
  featured: false,
  status: "active",
  colors: [{ colorName: "", colorCode: "", images: [] }],
  variants: [{ sku: "", color: "", size: "", stock: "" }],
  shownHereWith: [],
  seo: { metaTitle: "", metaDescription: "" },
  galleryImages: [],
});

const validateProductData = (productData) => {
  const errors = {};
  const trimmedName = String(productData.name || "").trim();
  const trimmedCategoryId = String(productData.categoryId || "").trim();
  const priceValue = Number(productData.price);
  const salePriceValue = productData.salePrice === "" || productData.salePrice === null || productData.salePrice === undefined
    ? null
    : Number(productData.salePrice);

  if (!trimmedName) {
    errors.name = "Title is required.";
  }

  if (!trimmedCategoryId) {
    errors.categoryId = "Please select a category.";
  }

  if (productData.price === "" || Number.isNaN(priceValue) || priceValue <= 0) {
    errors.price = "Price must be greater than zero.";
  }

  if (salePriceValue !== null && (Number.isNaN(salePriceValue) || salePriceValue < 0)) {
    errors.salePrice = "Sale price cannot be negative.";
  }

  if (salePriceValue !== null && priceValue > 0 && salePriceValue > priceValue) {
    errors.salePrice = "Sale price cannot exceed base price.";
  }

  const variantIssues = [];
  (productData.variants || []).forEach((variant, index) => {
    const hasValues = [variant.sku, variant.color, variant.size, variant.stock].some((value) => String(value || "").trim() !== "");
    if (!hasValues) return;

    if (!String(variant.sku || "").trim()) {
      variantIssues.push(`Variant ${index + 1} is missing an SKU.`);
    }

    if (!String(variant.size || "").trim() && !String(variant.color || "").trim()) {
      variantIssues.push(`Variant ${index + 1} needs either a size or color.`);
    }

    if (variant.stock !== "" && variant.stock !== null && variant.stock !== undefined) {
      const stockValue = Number(variant.stock);
      if (Number.isNaN(stockValue) || stockValue < 0) {
        variantIssues.push(`Variant ${index + 1} stock must be zero or greater.`);
      }
    }
  });

  if (variantIssues.length) {
    errors.variants = variantIssues;
  }

  return errors;
};

const deleteProductStorageAssets = async (product) => {
  if (!product) return;

  const storageContext = getProductStorageContext(product);
  const folderPath = buildProductStoragePath({
    ...storageContext,
    assetType: "base",
  });

  const assetPaths = [
    `${folderPath}/thumbnail/thumbnail.jpg`,
    ...Array.from({ length: 8 }, (_, index) => `${folderPath}/gallery/${String(index + 1).padStart(2, "0")}.jpg`),
  ];

  const colorPaths = (product.colors || [])
    .map((color) => color.colorName)
    .filter(Boolean)
    .map((colorName) => `${buildProductStoragePath({ ...storageContext, colorName, assetType: "color" })}/01.jpg`);

  await Promise.allSettled(
    [...assetPaths, ...colorPaths].map((assetPath) => deleteObject(ref(storage, assetPath)))
  );
};

export default function ProductsPage() {
  const { isMax768, isMax480 } = useViewportFlags();
  const [activeCategory, setActiveCategory] = useState("All");
  const [categoryItems, setCategoryItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [productItems, setProductItems] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteProduct, setPendingDeleteProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setProductItems(
          snapshot.docs.map((productDocument) => ({
            id: productDocument.id,
            ...productDocument.data(),
          }))
        );
        setLoadingProducts(false);
      },
      (error) => {
        console.error("Unable to load products:", error);
        setErrorMessage("Unable to load products right now.");
        setLoadingProducts(false);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const data = snapshot.docs
          .map((categoryDocument) => ({
            id: categoryDocument.id,
            ...categoryDocument.data(),
          }))
          .filter((category) => category.name)
          .sort((a, b) => {
            const aCreatedAt = a.createdAt?.toMillis?.() || 0;
            const bCreatedAt = b.createdAt?.toMillis?.() || 0;

            if (aCreatedAt && bCreatedAt) {
              return aCreatedAt - bCreatedAt;
            }

            return a.name.localeCompare(b.name);
          });

        setCategoryItems(data);
        setLoadingCategories(false);
      },
      (error) => {
        console.error("Unable to load categories:", error);
        setLoadingCategories(false);
      }
    );

    return unsubscribe;
  }, []);

  const selectedCategory = categoryItems.find((category) => category.id === activeCategory);

  const filteredProductItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const list = selectedCategory
      ? productItems.filter((product) => {
        const productCategories = [product.categoryId, product.category, product.categorySlug]
          .filter(Boolean)
          .map((value) => String(value).toLowerCase());

        const selectedCategoryValues = [selectedCategory.id, selectedCategory.slug, selectedCategory.name]
          .filter(Boolean)
          .map((value) => String(value).toLowerCase());

        return selectedCategoryValues.some((categoryValue) => productCategories.includes(categoryValue));
      })
      : productItems;

    if (!term) return list;

    return list.filter((product) => {
      const searchable = [
        product.name,
        product.title,
        product.slug,
        product.categoryName,
        product.categoryId,
        product.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(term);
    });
  }, [productItems, searchTerm, selectedCategory]);

  const sortedProductItems = useMemo(() => {
    const sortableItems = [...filteredProductItems];
    sortableItems.sort((left, right) => {
      const leftValue = String(left[sortKey] || "").toLowerCase();
      const rightValue = String(right[sortKey] || "").toLowerCase();
      const leftNumber = Number(left[sortKey]);
      const rightNumber = Number(right[sortKey]);
      const isNumeric = Number.isFinite(leftNumber) && Number.isFinite(rightNumber);

      let comparison = 0;
      if (isNumeric) {
        comparison = leftNumber - rightNumber;
      } else {
        comparison = leftValue.localeCompare(rightValue);
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    return sortableItems;
  }, [filteredProductItems, sortDirection, sortKey]);

  const totalPages = Math.max(1, Math.ceil(sortedProductItems.length / 8));
  const paginatedProductItems = useMemo(() => {
    const startIndex = (currentPage - 1) * 8;
    return sortedProductItems.slice(startIndex, startIndex + 8);
  }, [currentPage, sortedProductItems]);

  const handleDeleteProduct = async (product) => {
    setPendingDeleteProduct(product);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!pendingDeleteProduct) return;

    setDeletingProduct(true);
    try {
      const storageUrls = [...new Set(getProductStorageUrls(pendingDeleteProduct))];
      const deletionResults = await Promise.allSettled([
        ...storageUrls.map(async (url) => deleteObject(ref(storage, url))),
        deleteProductStorageAssets(pendingDeleteProduct),
      ]);

      deletionResults.forEach((result) => {
        if (result.status === "rejected") {
          console.error("Unable to delete a product image:", result.reason);
        }
      });

      await deleteDoc(doc(db, "products", pendingDeleteProduct.id));
      setErrorMessage("");
    } catch (error) {
      console.error("Unable to delete product:", error);
      setErrorMessage("Unable to delete product. Please try again.");
    } finally {
      setDeletingProduct(false);
      setDeleteDialogOpen(false);
      setPendingDeleteProduct(null);
    }
  };

  return (
    <AdminPage
      title="Products"
      description="Manage your product catalog, images, and variants from one place."
      bodyStyle={{
        background: "#ffffff",
        border: "1px solid #000000",
        borderRadius: isMax768 ? "12px" : "16px",
        padding: isMax768 ? "16px" : "24px",
        marginTop: "32px",
      }}
      actions={(
        <>
          <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Products" }]} />
          <AdminToolbar style={{ gap: "16px", justifyContent: "space-between", marginTop: "8px" }}>
            <AdminSearch
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search products..."
              containerStyle={{ maxWidth: isMax768 ? "100%" : "360px" }}
            />
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setShowModal(true);
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                borderRadius: "16px",
                background: "#f5f5f5",
                color: "#000000",
                padding: "12px 22px",
                fontSize: "16px",
                fontWeight: 600,
                border: "1px solid #7f7f7f",
                cursor: "pointer",
                transition: "all 0.2s ease",
                width: isMax768 ? "100%" : undefined,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#000000";
                e.currentTarget.style.color = "#ffffff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#f5f5f5";
                e.currentTarget.style.color = "#000000";
              }}
            >
              <HiOutlinePlus size={18} color="inherit" />
              Add Product
            </button>
          </AdminToolbar>
          <div style={{ marginTop: "16px", display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
            <select
              value={sortKey}
              onChange={(event) => setSortKey(event.target.value)}
              style={{ border: "1px solid #7f7f7f", borderRadius: "999px", padding: "8px 14px", background: "#ffffff", color: "#000000" }}
            >
              <option value="name">Sort by Name</option>
              <option value="price">Sort by Price</option>
              <option value="status">Sort by Status</option>
            </select>
            <button
              type="button"
              onClick={() => setSortDirection((current) => (current === "asc" ? "desc" : "asc"))}
              style={{ border: "1px solid #7f7f7f", borderRadius: "999px", padding: "8px 14px", background: "#ffffff", color: "#000000" }}
            >
              {sortDirection === "asc" ? "Ascending" : "Descending"}
            </button>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {[
                { id: "All", name: "All" },
                ...categoryItems,
              ].map((category) => {
                const selected = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(category.id);
                      setCurrentPage(1);
                    }}
                    style={{
                      borderRadius: "999px",
                      padding: "10px 18px",
                      fontSize: "12px",
                      fontWeight: 700,
                      letterSpacing: "0.15em",
                      textTransform: "uppercase",
                      border: selected ? "1px solid #000000" : "1px solid #7f7f7f",
                      cursor: "pointer",
                      background: selected ? "#000000" : "#ffffff",
                      color: selected ? "#ffffff" : "#000000",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    >
      {errorMessage ? (
        <div style={{ marginBottom: "16px", border: "1px solid #dc2626", borderRadius: "12px", padding: "12px 14px", background: "#fef2f2", color: "#991b1b" }}>
          {errorMessage}
        </div>
      ) : null}

      {loadingProducts || loadingCategories ? (
        <LoadingState message="Loading products and categories..." />
      ) : productItems.length === 0 ? (
        <EmptyState title="No products yet" description="Add a product here to start building your catalog." icon={HiOutlineShoppingBag} />
      ) : filteredProductItems.length === 0 ? (
        <EmptyState title="No products match your search" description="Try a different keyword or switch categories to see more products." icon={HiOutlineMagnifyingGlass} />
      ) : (
        <>
          <div
            style={{
              marginTop: "24px",
              marginLeft: isMax768 ? "-16px" : undefined,
              marginRight: isMax768 ? "-16px" : undefined,
              overflowX: "auto",
              borderRadius: isMax768 ? 0 : "16px",
              borderTop: "1px solid #7f7f7f",
              borderBottom: "1px solid #7f7f7f",
              borderLeft: isMax768 ? 0 : "1px solid #7f7f7f",
              borderRight: isMax768 ? 0 : "1px solid #7f7f7f",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "920px" }}>
              <thead>
                <tr style={{ background: "#f5f5f5", color: "#000000", textAlign: "left", fontSize: "14px", fontWeight: 700, letterSpacing: "0.1em", borderBottom: "1px solid #7f7f7f" }}>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>Product</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>Category</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>Price</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>Stock</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>Sizes</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>Status</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProductItems.map((product) => (
                  <tr key={product.id} style={{ background: "#ffffff", borderBottom: "1px solid #e5e5e5" }}>
                    <td style={{ padding: "16px 20px", verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                        {(product.thumbnail || product.galleryImages?.[0]) ? (
                          <Image src={product.thumbnail || product.galleryImages[0]} alt={product.name || product.title || "Product"} width={68} height={68} style={{ width: "68px", height: "68px", flexShrink: 0, objectFit: "cover", borderRadius: "10px", border: "1px solid #e5e5e5" }} />
                        ) : (
                          <div style={{ width: "68px", height: "68px", flexShrink: 0, borderRadius: "10px", background: "#f5f5f5", border: "1px solid #e5e5e5", display: "flex", alignItems: "center", justifyContent: "center", color: "#7f7f7f", fontSize: "12px", fontWeight: 700 }}>
                            IMG
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 700, fontSize: "14px", color: "#000000" }}>{product.name || product.title || "Untitled product"}</div>
                          <div style={{ color: "#7f7f7f", fontSize: "12px", marginTop: "4px" }}>{product.slug || product.id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "16px 20px", verticalAlign: "middle", color: "#000000", fontSize: "14px" }}>{product.categoryName || product.categoryId || product.category || "—"}</td>
                    <td style={{ padding: "16px 20px", verticalAlign: "middle", color: "#000000", fontWeight: 700, fontSize: "14px" }}>{formatProductPrice(product.price)}</td>
                    <td style={{ padding: "16px 20px", verticalAlign: "middle", color: "#000000", fontSize: "14px" }}>{getProductStock(product)}</td>
                    <td style={{ padding: "16px 20px", verticalAlign: "middle", color: "#000000", fontSize: "14px" }}>{getProductSizes(product)}</td>
                    <td style={{ padding: "16px 20px", verticalAlign: "middle" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: "999px", background: "#f0fdf4", color: "#166534", padding: "8px 16px", fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", border: "1px solid #bbf7d0" }}>
                        {product.status || "—"}
                      </span>
                    </td>
                    <td style={{ padding: "16px 20px", verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                        <button type="button" onClick={() => { setEditingProduct(product); setShowModal(true); }} style={{ border: "none", background: "transparent", color: "#000000", cursor: "pointer", padding: "8px", display: "flex", alignItems: "center", borderRadius: "6px", transition: "all 0.2s ease" }}>
                          <HiOutlinePencilSquare size={18} />
                        </button>
                        <button type="button" onClick={() => handleDeleteProduct(product)} style={{ border: "none", background: "transparent", color: "#000000", cursor: "pointer", padding: "8px", display: "flex", alignItems: "center", borderRadius: "6px", transition: "all 0.2s ease" }}>
                          <HiOutlineTrash size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <AdminPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </>
      )}

      <DeleteDialog
        isOpen={deleteDialogOpen}
        title={deletingProduct ? "Deleting product" : "Delete product"}
        message={deletingProduct ? "Please wait while the product is removed." : "This will permanently remove the selected product and any associated storage assets."}
        confirmLabel={deletingProduct ? "Deleting..." : "Delete"}
        onConfirm={confirmDeleteProduct}
        onCancel={() => {
          if (deletingProduct) return;
          setDeleteDialogOpen(false);
          setPendingDeleteProduct(null);
        }}
      />

      {showModal && (
        <ProductForm
          key={editingProduct?.id || "new-product"}
          product={editingProduct}
          categories={categoryItems}
          onClose={() => {
            setShowModal(false);
            setEditingProduct(null);
            setErrorMessage("");
          }}
        />
      )}
    </AdminPage>
  );
}

function ProductForm({
  product = null,
  categories = [],
  onClose = () => { },
}) {
  const { isMax768 } = useViewportFlags();
  const [productData, setProductData] = useState(() => {
    const emptyProduct = {
    brand: "",

    name: "",

    slug: "",

    categoryId: "",

    categoryName: "",

    categorySlug: "",

    subCategoryId: "",

    subCategoryName: "",

    subCategorySlug: "",

    price: "",

    salePrice: "",

    thumbnail: "",

    description: "",

    editorsNote: "",

    sizeAndFit: "",

    detailsAndCare: "",

    deliveryAndReturns: "",

    featured: false,

    status: "active",

    colors: [
      {
        colorName: "",
        colorCode: "",
        images: [],
      },
    ],

    variants: [
      {
        sku: "",
        color: "",
        size: "",
        stock: "",
      },
    ],

    shownHereWith: [],

    seo: {
      metaTitle: "",
      metaDescription: "",
    },

      galleryImages: [],
    };

    if (!product) return emptyProduct;

    return {
      ...emptyProduct,
      ...product,
      colors: product.colors?.length
        ? product.colors.map((color) => ({
          ...color,
          images: [...(color.images || [])],
        }))
        : emptyProduct.colors,
      variants: product.variants?.length
        ? product.variants.map((variant) => ({ ...variant }))
        : emptyProduct.variants,
      shownHereWith: [...(product.shownHereWith || [])],
      seo: {
        ...emptyProduct.seo,
        ...product.seo,
      },
    };
  });

  const addColor = () => {
    setProductData((prev) => ({
      ...prev,
      colors: [
        ...prev.colors,
        {
          colorName: "",
          colorCode: "",
          images: [],
        },
      ],
    }));

    setColorImageStates((prev) => [...prev, []]);
  };

  const removeColor = (index) => {
    const removedImages = (colorImageStates[index] || []).filter((image) => image.url);

    setRemovedColorImageUrls((prev) => [...prev, ...removedImages.map((image) => image.url)]);
    setColorImageStates((prev) => prev.filter((_, i) => i !== index));
    setProductData((prev) => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== index),
    }));
  };

  const addVariant = () => {
    setProductData((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          sku: "",
          color: "",
          size: "",
          stock: "",
        },
      ],
    }));
  };

  const removeVariant = (index) => {
    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const handleChange = (field, value) => {
    setProductData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleColorChange = (
    index,
    field,
    value
  ) => {
    setProductData((prev) => ({
      ...prev,
      colors: prev.colors.map((color, i) =>
        i === index ? { ...color, [field]: value } : color
      ),
    }));
  };

  const handleVariantChange = (
    index,
    field,
    value
  ) => {
    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.map((variant, i) =>
        i === index ? { ...variant, [field]: value } : variant
      ),
    }));
  };

  const getColorSlug = (value, fallbackIndex = 0) => {
    const slugValue = String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    return slugValue || `color-${fallbackIndex + 1}`;
  };

  const saveProduct = async () => {
    try {
      setUploading(true);

      const category = categories.find((item) => item.id === productData.categoryId);
      const subcategory = category?.subcategories?.find(
        (sub) => sub.id === productData.subCategoryId || sub.slug === productData.subCategoryId
      );

      const categoryName = category?.name || productData.categoryName || productData.categoryId || "uncategorized";
      const categorySlug = category?.slug || productData.categorySlug || productData.categoryId;
      const subCategoryName = subcategory?.name || productData.subCategoryName || productData.subCategoryId || "all";
      const subCategorySlug = subcategory?.slug || productData.subCategorySlug || productData.subCategoryId;
      const productSlug = productData.slug || productData.name || "product";

      const uploadedUrls = [];
      let uploadedThumbnailUrl = "";
      const storageContext = getProductStorageContext({
        ...productData,
        categorySlug,
        subCategorySlug,
      });

      for (const [index, image] of galleryImages.entries()) {
        if (!image.file) {
          uploadedUrls.push(image.url);
          continue;
        }

        const uploadResult = await uploadProductImageAsset(image.file, {
          ...storageContext,
          assetType: "gallery",
          index,
        });

        uploadedUrls.push(uploadResult.url);

        if (!uploadedThumbnailUrl) {
          const thumbnailResult = await uploadProductImageAsset(image.file, {
            ...storageContext,
            assetType: "thumbnail",
          });
          uploadedThumbnailUrl = thumbnailResult.url;
        }
      }

      const colorPayload = await Promise.all(
        productData.colors.map(async (color, colorIndex) => {
          const colorImages = colorImageStates[colorIndex] || [];
          const existingColorImageUrls = colorImages.filter((image) => !image.file && image.url).map((image) => image.url);
          const pendingColorImages = colorImages.filter((image) => image.file);
          const uploadedColorImageUrls = [...existingColorImageUrls];

          for (const [imageIndex, imageItem] of pendingColorImages.entries()) {
            const uploadIndex = existingColorImageUrls.length + imageIndex;
            const extension = imageItem.file.name.includes(".")
              ? imageItem.file.name.slice(imageItem.file.name.lastIndexOf("."))
              : ".jpg";

            const uploadResult = await uploadProductImageAsset(imageItem.file, {
              ...storageContext,
              colorName: getColorSlug(color.colorName, colorIndex),
              assetType: "color",
              fileName: `${String(uploadIndex + 1).padStart(2, "0")}${extension}`,
              index: uploadIndex,
            });

            uploadedColorImageUrls.push(uploadResult.url);
          }

          return {
            ...color,
            images: uploadedColorImageUrls,
          };
        })
      );

      const productFields = { ...productData };
      delete productFields.id;
      delete productFields.createdAt;
      delete productFields.updatedAt;

      const productPayload = {
        ...productFields,
        categoryName,
        categorySlug,
        subCategoryName,
        subCategorySlug,
        galleryImages: uploadedUrls,
        thumbnail: uploadedThumbnailUrl || (uploadedUrls.includes(productData.thumbnail)
          ? productData.thumbnail
          : uploadedUrls[0] || ""),
        colors: colorPayload,
        updatedAt: serverTimestamp(),
      };

      if (product?.id) {
        await updateDoc(doc(db, "products", product.id), productPayload);

        const deletedImageResults = await Promise.allSettled(
          [...new Set(removedStorageUrls)].map(async (url) =>
            deleteObject(ref(storage, url))
          )
        );

        deletedImageResults.forEach((result) => {
          if (result.status === "rejected") {
            console.error("Unable to delete a replaced product image:", result.reason);
          }
        });

        const deletedColorImageResults = await Promise.allSettled(
          [...new Set(removedColorImageUrls)].map(async (url) =>
            deleteObject(ref(storage, url))
          )
        );

        deletedColorImageResults.forEach((result) => {
          if (result.status === "rejected") {
            console.error("Unable to delete a color image:", result.reason);
          }
        });
      } else {
        await addDoc(collection(db, "products"), {
          ...productPayload,
          createdAt: serverTimestamp(),
        });
      }

      alert(product?.id ? "Product Updated" : "Product Added");

      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const generateSlug = (value) =>
    value
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");

  const [uploading, setUploading] = useState(false);

  const [colorImageStates, setColorImageStates] = useState(() =>
    (product?.colors || []).map((color) => createColorImageState(color.images || []))
  );
  const [removedColorImageUrls, setRemovedColorImageUrls] = useState([]);

  const [galleryImages, setGalleryImages] = useState(() => {
    const storedImages = product?.galleryImages?.length
      ? product.galleryImages
      : product?.thumbnail
        ? [product.thumbnail]
        : [];

    return storedImages.map((url) => ({
      url,
      preview: url,
      file: null,
    }));
  });

  const [removedStorageUrls, setRemovedStorageUrls] = useState([]);
  const [urlInput, setUrlInput] = useState("");

  const addImageUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setGalleryImages((prev) => {
      if (prev.length >= 8) return prev;
      return [...prev, { url: trimmed, preview: trimmed, file: null }];
    });
    setUrlInput("");
  };

  const addImages = (files) => {
    setGalleryImages((prev) => {
      const availableSlots = 8 - prev.length;
      const selectedImages = files
        .slice(0, availableSlots)
        .map((file) => ({
          file,
          preview: URL.createObjectURL(file),
        }));

      return [...prev, ...selectedImages];
    });
  };

  const removeImage = (indexToRemove) => {
    setGalleryImages((prev) => {
      const imageToRemove = prev[indexToRemove];

      if (imageToRemove.file) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      if (imageToRemove.url) {
        setRemovedStorageUrls((current) => [...current, imageToRemove.url]);
      }

      return prev.filter((_, index) => index !== indexToRemove);
    });
  };

  const handleColorImageUpload = (colorIndex, files) => {
    const selectedFiles = Array.from(files || []);

    if (!selectedFiles.length) return;

    setColorImageStates((prev) =>
      prev.map((images, index) =>
        index === colorIndex
          ? [
              ...images,
              ...selectedFiles.map((file) => ({
                url: "",
                preview: URL.createObjectURL(file),
                file,
                isExisting: false,
              })),
            ]
          : images
      )
    );
  };

  const removeColorImage = (colorIndex, imageIndex) => {
    setColorImageStates((prev) => {
      const colorImages = prev[colorIndex] || [];
      const imageToRemove = colorImages[imageIndex];

      if (imageToRemove?.file && imageToRemove.preview) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      if (imageToRemove?.url) {
        setRemovedColorImageUrls((current) => [...current, imageToRemove.url]);
      }

      return prev.map((images, index) =>
        index === colorIndex
          ? images.filter((_, currentIndex) => currentIndex !== imageIndex)
          : images
      );
    });
  };

  const inputStyle = {
    width: "100%",
    height: "46px",
    background: "#ffffff",
    border: "1px solid #7f7f7f",
    borderRadius: "14px",
    padding: "0 14px",
    color: "#000000",
    outline: "none",
    fontSize: "15px",
    fontFamily: "Times New Roman, serif",
  };

  const labelStyle = {
    fontSize: "12px",
    color: "#4b5563",
    fontWeight: 700,
    marginBottom: "8px",
    display: "block",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(17, 24, 39, 0.35)",
        display: "flex",
        justifyContent: "center",
        alignItems: isMax768 ? "stretch" : "center",
        zIndex: 9999,
        padding: isMax768 ? "10px" : "24px",
      }}
    >
      <div
        style={{
          width: isMax768 ? "100%" : "780px",
          maxWidth: "100%",
          maxHeight: isMax768 ? "calc(100dvh - 20px)" : "92vh",
          overflowY: "auto",
          background: "#ffffff",
          borderRadius: isMax768 ? "14px" : "20px",
          border: "1px solid #7f7f7f",
          boxShadow: "0 18px 60px rgba(0, 0, 0, 0.14)",
          color: "#000000",
          fontFamily: "Times New Roman, serif",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: isMax768 ? "16px" : "20px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            {product?.id ? "Edit product" : "Add new product"}
          </h2>

          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "#000000",
              cursor: "pointer",
            }}
          >
            <HiOutlineXMark size={22} />
          </button>
        </div>

        <div style={{ padding: isMax768 ? "16px" : "24px" }}>
          {/* Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMax768 ? "1fr" : "1fr 1fr",
              gap: "20px 16px",
            }}
          >
            <div>
              <label style={labelStyle}>
                Brand
              </label>

              <input
                style={inputStyle}
                value={productData.brand}
                onChange={(e) =>
                  handleChange(
                    "brand",
                    e.target.value
                  )
                }
                placeholder="CELINE"
              />
            </div>
            <div>
              <label style={labelStyle}>Title *</label>
              <input
                style={inputStyle}
                value={productData.name}
                onChange={(e) => {
                  handleChange(
                    "name",
                    e.target.value
                  );

                  handleChange(
                    "slug",
                    generateSlug(
                      e.target.value
                    )
                  );
                }}
                placeholder="Product Name"
              />
            </div>

            <div>
              <label style={labelStyle}>
                Slug
              </label>

              <input
                style={inputStyle}
                value={productData.slug}
                onChange={(e) =>
                  handleChange(
                    "slug",
                    e.target.value
                  )
                }
                placeholder="boombox-tee"
              />
            </div>

            <div>
              <label style={labelStyle}>
                Category
              </label>

              <select
                style={inputStyle}
                value={productData.categoryId}
                onChange={(e) => {
                  const category = categories.find((item) => item.id === e.target.value);
                  handleChange("categoryId", e.target.value);
                  handleChange("categoryName", category?.name || "");
                  handleChange("categorySlug", category?.slug || "");
                  handleChange("subCategoryId", "");
                  handleChange("subCategoryName", "");
                  handleChange("subCategorySlug", "");
                }}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>
                Sub Category
              </label>

              {categories.find((item) => item.id === productData.categoryId)?.subcategories?.length ? (
                <select
                  style={inputStyle}
                  value={productData.subCategoryId}
                  onChange={(e) => {
                    const category = categories.find((item) => item.id === productData.categoryId);
                    const subcategory = category?.subcategories?.find(
                      (sub) => sub.id === e.target.value || sub.slug === e.target.value
                    );
                    handleChange("subCategoryId", e.target.value);
                    handleChange("subCategoryName", subcategory?.name || e.target.value);
                    handleChange("subCategorySlug", subcategory?.slug || e.target.value);
                  }}
                >
                  <option value="">Select subcategory</option>
                  {categories
                    .find((item) => item.id === productData.categoryId)
                    ?.subcategories?.map((sub) => (
                      <option key={sub.id || sub.slug} value={sub.id || sub.slug}>
                        {sub.name}
                      </option>
                    ))}
                </select>
              ) : (
                <input
                  style={inputStyle}
                  value={productData.subCategoryId}
                  onChange={(e) => {
                    handleChange("subCategoryId", e.target.value);
                    handleChange("subCategoryName", e.target.value);
                    handleChange("subCategorySlug", e.target.value);
                  }}
                  placeholder="polo-shirts"
                />
              )}
            </div>

            <div>
              <label style={labelStyle}>
                Price (₹) *
              </label>

              <input
                type="number"
                style={inputStyle}
                value={productData.price}
                onChange={(e) =>
                  handleChange(
                    "price",
                    e.target.value
                  )
                }
                placeholder="999"
              />
            </div>

            <div>
              <label style={labelStyle}>
                Sale Price
              </label>

              <input
                type="number"
                style={inputStyle}
                value={productData.salePrice}
                onChange={(e) =>
                  handleChange(
                    "salePrice",
                    e.target.value
                  )
                }
              />
            </div>

            <div>
              <label style={labelStyle}>
                Status
              </label>

              <select
                style={inputStyle}
                value={productData.status}
                onChange={(e) =>
                  handleChange(
                    "status",
                    e.target.value
                  )
                }
              >
                <option value="active">
                  Active
                </option>

                <option value="inactive">
                  Inactive
                </option>

                <option value="draft">
                  Draft
                </option>
              </select>
            </div>

            <div style={{ gridColumn: isMax768 ? "auto" : "1 / span 2" }}>
              <label style={labelStyle}>
                Description
              </label>

              <textarea
                rows={5}
                value={
                  productData.description
                }
                onChange={(e) =>
                  handleChange(
                    "description",
                    e.target.value
                  )
                }
                placeholder="Premium combed cotton..."
                style={{
                  width: "100%",
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  borderRadius: "14px",
                  padding: "14px",
                  color: "#000000",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ gridColumn: isMax768 ? "auto" : "1 / span 2" }}>
              <label style={labelStyle}>
                Editors Note
              </label>

              <textarea
                rows={4}
                value={productData.editorsNote}
                onChange={(e) =>
                  handleChange(
                    "editorsNote",
                    e.target.value
                  )
                }
                style={{
                  width: "100%",
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  borderRadius: "14px",
                  padding: "14px",
                  color: "#000000",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ gridColumn: isMax768 ? "auto" : "1 / span 2" }}>
              <label style={labelStyle}>
                Size & Fit
              </label>

              <textarea
                rows={4}
                value={productData.sizeAndFit}
                onChange={(e) =>
                  handleChange(
                    "sizeAndFit",
                    e.target.value
                  )
                }
                style={{
                  width: "100%",
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  borderRadius: "14px",
                  padding: "14px",
                  color: "#000000",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ gridColumn: isMax768 ? "auto" : "1 / span 2" }}>
              <label style={labelStyle}>
                Details & Care
              </label>

              <textarea
                rows={4}
                value={productData.detailsAndCare}
                onChange={(e) =>
                  handleChange(
                    "detailsAndCare",
                    e.target.value
                  )
                }
                style={{
                  width: "100%",
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  borderRadius: "14px",
                  padding: "14px",
                  color: "#000000",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ gridColumn: isMax768 ? "auto" : "1 / span 2" }}>
              <label style={labelStyle}>
                Delivery & Returns
              </label>

              <textarea
                rows={4}
                value={productData.deliveryAndReturns}
                onChange={(e) =>
                  handleChange(
                    "deliveryAndReturns",
                    e.target.value
                  )
                }
                style={{
                  width: "100%",
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  borderRadius: "14px",
                  padding: "14px",
                  color: "#000000",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </div>

            <div>
              <label>
                <input
                  type="checkbox"
                  checked={productData.featured}
                  onChange={(e) =>
                    handleChange(
                      "featured",
                      e.target.checked
                    )
                  }
                />

                Featured Product
              </label>
            </div>

            <div style={{ gridColumn: isMax768 ? "auto" : "1 / span 2" }}>
              <label style={labelStyle}>
                Meta Title
              </label>

              <input
                style={inputStyle}
                value={productData.seo.metaTitle}
                onChange={(e) =>
                  setProductData((prev) => ({
                    ...prev,
                    seo: {
                      ...prev.seo,
                      metaTitle:
                        e.target.value,
                    },
                  }))
                }
              />
            </div>

            <div style={{ gridColumn: isMax768 ? "auto" : "1 / span 2" }}>
              <label style={labelStyle}>
                Meta Description
              </label>

              <textarea
                rows={3}
                value={
                  productData.seo
                    .metaDescription
                }
                onChange={(e) =>
                  setProductData((prev) => ({
                    ...prev,
                    seo: {
                      ...prev.seo,
                      metaDescription:
                        e.target.value,
                    },
                  }))
                }
                style={{
                  width: "100%",
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  borderRadius: "14px",
                  padding: "14px",
                  color: "#000000",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </div>

            {/* Upload Card */}

            <div
              style={{
                gridColumn: isMax768 ? "auto" : "1 / span 2",
                border: "1px solid #e5e7eb",
                borderRadius: "18px",
                padding: "18px",
                background: "#f5f5f5",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: isMax768 ? "stretch" : undefined,
                  flexDirection: isMax768 ? "column" : "row",
                  justifyContent: "space-between",
                  marginBottom: "14px",
                }}
              >
                <div>
                  <div
                    style={{
                      color: "#374151",
                      fontWeight: 700,
                      fontSize: "13px",
                    }}
                  >
                    PRODUCT PHOTOS
                  </div>

                  <div
                    style={{
                      fontSize: "12px",
                      color: "#6b7280",
                      marginTop: "4px",
                    }}
                  >
                    Up to 8 images — Front, Back, etc.
                  </div>
                </div>

                <div
                  style={{
                    background: "#f3f4f6",
                    color: "#111827",
                    borderRadius: "999px",
                    padding: "6px 12px",
                    fontWeight: 700,
                    fontSize: "12px",
                  }}
                >
                  {galleryImages.length}/8
                </div>
              </div>

              {uploading && (
                <div
                  style={{
                    marginBottom: "12px",
                    fontWeight: 600,
                    color: "#111827",
                  }}
                >
                  Uploading Images...
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                  marginBottom: "14px",
                }}
              >
                {galleryImages.length === 0 ? (
                  <div>
                    No photos uploaded
                  </div>
                ) : (
                  galleryImages.map(
                    (image, index) => (
                      <div
                        key={image.preview}
                        style={{
                          position: "relative",
                          width: "100px",
                          height: "100px",
                        }}
                      >
                        <Image
                          src={image.preview}
                          alt={`Product preview ${index + 1}`}
                          width={100}
                          height={100}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            borderRadius: "10px",
                            border: "1px solid #ddd",
                          }}
                        />
                        <button
                          type="button"
                          aria-label={`Remove product photo ${index + 1}`}
                          onClick={() => removeImage(index)}
                          style={{
                            position: "absolute",
                            top: "6px",
                            right: "6px",
                            width: "24px",
                            height: "24px",
                            padding: 0,
                            border: "none",
                            borderRadius: "50%",
                            background: "rgba(17, 24, 39, 0.85)",
                            color: "#ffffff",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <HiOutlineXMark size={16} />
                        </button>
                      </div>
                    )
                  )
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginBottom: "14px",
                }}
              >
                <label
                  style={{
                    height: "40px",
                    padding: "0 18px",
                    borderRadius: "12px",
                    background: galleryImages.length >= 8 ? "#e5e7eb" : "#ffffff",
                    border: "1px solid #7f7f7f",
                    color: galleryImages.length >= 8 ? "#6b7280" : "#000000",
                    cursor: galleryImages.length >= 8 ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    pointerEvents: galleryImages.length >= 8 ? "none" : "auto",
                  }}
                >
                  Add Photos

                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    hidden
                    disabled={galleryImages.length >= 8}
                    onChange={(e) => {
                      addImages(Array.from(e.target.files));
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {galleryImages.length >= 8 && (
                <div
                  role="status"
                  style={{
                    margin: "-4px 0 14px",
                    color: "#6b7280",
                    fontSize: "12px",
                    lineHeight: 1.5,
                  }}
                >
                  Maximum of 8 photos reached. Remove a photo to add another.
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: isMax768 ? "stretch" : undefined,
                  flexDirection: isMax768 ? "column" : "row",
                  gap: "10px",
                }}
              >
                <input
                  style={{
                    ...inputStyle,
                    flex: 1,
                  }}
                  placeholder="Paste image URL..."
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addImageUrl();
                    }
                  }}
                />

                <button
                  type="button"
                  onClick={addImageUrl}
                  style={{
                    minHeight: isMax768 ? "42px" : undefined,
                    width: isMax768 ? "100%" : "110px",
                    borderRadius: "12px",
                    border: "none",
                    background: "#111827",
                    color: "#ffffff",
                    cursor: "pointer",
                  }}
                >
                  Add URL
                </button>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: "24px",
              border: "1px solid #e5e7eb",
              borderRadius: "16px",
              padding: "20px",
            }}
          >
            <h3>Color Variants</h3>

            {productData.colors.map((color, index) => {
              const colorImages = colorImageStates[index] || [];

              return (
                <div
                  key={index}
                  style={{
                    marginTop: "16px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "14px",
                    padding: "14px",
                    background: "#ffffff",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMax768 ? "1fr" : "1fr 1fr auto",
                      gap: "12px",
                    }}
                  >
                    <input
                      style={inputStyle}
                      placeholder="Red"
                      value={color.colorName}
                      onChange={(e) =>
                        handleColorChange(index, "colorName", e.target.value)
                      }
                    />

                    <input
                      style={inputStyle}
                      placeholder="#FF0000"
                      value={color.colorCode}
                      onChange={(e) =>
                        handleColorChange(index, "colorCode", e.target.value)
                      }
                    />

                    <button
                      type="button"
                      onClick={() => removeColor(index)}
                      style={{
                        border: "1px solid #7f7f7f",
                        borderRadius: "12px",
                        background: "#ffffff",
                        color: "#000000",
                        cursor: "pointer",
                      }}
                    >
                      Remove
                    </button>
                  </div>

                  <div style={{ marginTop: "12px" }}>
                    <label
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "8px 12px",
                        borderRadius: "12px",
                        border: "1px solid #7f7f7f",
                        background: "#ffffff",
                        color: "#000000",
                        cursor: "pointer",
                      }}
                    >
                      Upload Images
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          handleColorImageUpload(index, e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      flexWrap: "wrap",
                      marginTop: "12px",
                    }}
                  >
                    {colorImages.length === 0 ? (
                      <div style={{ color: "#6b7280", fontSize: "13px" }}>
                        No images for this color yet
                      </div>
                    ) : (
                      colorImages.map((image, imageIndex) => (
                        <div
                          key={`${image.preview || image.url || imageIndex}`}
                          style={{
                            position: "relative",
                            width: "90px",
                            height: "90px",
                          }}
                        >
                          <Image
                            src={image.preview}
                            alt={`${color.colorName || "Color"} preview ${imageIndex + 1}`}
                            width={90}
                            height={90}
                            style={{
                              width: "90px",
                              height: "90px",
                              objectFit: "cover",
                              borderRadius: "10px",
                              border: "1px solid #ddd",
                            }}
                          />
                          <button
                            type="button"
                            aria-label={`Remove color image ${imageIndex + 1}`}
                            onClick={() => removeColorImage(index, imageIndex)}
                            style={{
                              position: "absolute",
                              top: "4px",
                              right: "4px",
                              width: "22px",
                              height: "22px",
                              padding: 0,
                              border: "none",
                              borderRadius: "50%",
                              background: "rgba(17, 24, 39, 0.85)",
                              color: "#ffffff",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <HiOutlineXMark size={14} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={addColor}
              style={{
                marginTop: "16px",
                border: "1px solid #7f7f7f",
                borderRadius: "12px",
                background: "#ffffff",
                color: "#000000",
                cursor: "pointer",
                padding: "8px 14px",
              }}
            >
              + Add Color
            </button>
          </div>

          <div
            style={{
              marginTop: "24px",
              border: "1px solid #e5e7eb",
              borderRadius: "16px",
              padding: "20px",
            }}
          >
            <h3>Variants</h3>

            {productData.variants.map(
              (variant, index) => (
                <div
                  key={index}
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMax768 ? "1fr" : "1fr 1fr 1fr 1fr auto",
                    gap: "12px",
                    marginTop: "16px",
                  }}
                >
                  <input
                    style={inputStyle}
                    placeholder="SKU"
                    value={variant.sku}
                    onChange={(e) =>
                      handleVariantChange(
                        index,
                        "sku",
                        e.target.value
                      )
                    }
                  />

                  <input
                    style={inputStyle}
                    placeholder="Color"
                    value={variant.color}
                    onChange={(e) =>
                      handleVariantChange(
                        index,
                        "color",
                        e.target.value
                      )
                    }
                  />

                  <input
                    style={inputStyle}
                    placeholder="Size"
                    value={variant.size}
                    onChange={(e) =>
                      handleVariantChange(
                        index,
                        "size",
                        e.target.value
                      )
                    }
                  />

                  <input
                    style={inputStyle}
                    placeholder="Stock"
                    value={variant.stock}
                    onChange={(e) =>
                      handleVariantChange(
                        index,
                        "stock",
                        e.target.value
                      )
                    }
                  />

                  <button
                    onClick={() =>
                      removeVariant(index)
                    }
                  >
                    Remove
                  </button>
                </div>
              )
            )}

            <button
              onClick={addVariant}
              style={{
                marginTop: "16px",
              }}
            >
              + Add Variant
            </button>
          </div>

          <div
            style={{
              alignItems: isMax768 ? "stretch" : undefined,
              flexDirection: isMax768 ? "column" : undefined,
              marginTop: "24px",
            }}
          >
            <label style={labelStyle}>
              Shown Here With
            </label>

            <input
              style={inputStyle}
              value={productData.shownHereWith.join(",")}
              onChange={(e) =>
                setProductData((prev) => ({
                  ...prev,
                  shownHereWith: e.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                }))
              }
              placeholder="productId1, productId2"
            />
          </div>

          {/* Footer */}

          <div
            style={{
              marginTop: "28px",
              borderTop:
                "1px solid #e5e7eb",
              paddingTop: "18px",
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
            }}
          >
            <button
              onClick={onClose}
              style={{
                height: "42px",
                padding: "0 20px",
                background: "#ffffff",
                color: "#000000",
                border: "1px solid #7f7f7f",
                borderRadius: "12px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>

            <button
              onClick={saveProduct}
              disabled={uploading}
              style={{
                height: "42px",
                padding: "0 22px",
                border: "none",
                borderRadius: "12px",
                background: "#111827",
                color: "#ffffff",
                fontWeight: 700,
                cursor: uploading ? "not-allowed" : "pointer",
                opacity: uploading ? 0.65 : 1,
              }}
            >
              {uploading
                ? product?.id
                  ? "Updating Product..."
                  : "Creating Product..."
                : product?.id
                  ? "Update Product"
                  : "Create Product"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
