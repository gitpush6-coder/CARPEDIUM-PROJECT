"use client";

import { useEffect, useState } from "react";
import {
  HiOutlineMagnifyingGlass,
  HiOutlinePlus,
  HiOutlineShoppingBag,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineXMark,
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
import {
  deleteObject,
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";

import { storage } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";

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

const getProductImageFolderName = (productName) =>
  productName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "untitled_product";

export default function ProductsPage() {
  const { isMax768, isMax480 } = useViewportFlags();
  const [activeCategory, setActiveCategory] = useState("All");
  const [categoryItems, setCategoryItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [productItems, setProductItems] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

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
      },
      (error) => console.error("Unable to load products:", error)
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
      },
      (error) => console.error("Unable to load categories:", error)
    );

    return unsubscribe;
  }, []);

  const selectedCategory = categoryItems.find(
    (category) => category.id === activeCategory
  );

  const filteredProductItems = selectedCategory
    ? productItems.filter((product) => {
      const productCategories = [
        product.categoryId,
        product.category,
        product.categorySlug,
      ]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase());

      const selectedCategoryValues = [
        selectedCategory.id,
        selectedCategory.slug,
        selectedCategory.name,
      ]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase());

      return selectedCategoryValues.some((categoryValue) =>
        productCategories.includes(categoryValue)
      );
    })
    : productItems;

  const handleDeleteProduct = async (product) => {
    try {
      const storageUrls = [...new Set(getProductStorageUrls(product))];
      const deletionResults = await Promise.allSettled(
        storageUrls.map(async (url) => deleteObject(ref(storage, url)))
      );

      deletionResults.forEach((result) => {
        if (result.status === "rejected") {
          console.error("Unable to delete a product image:", result.reason);
        }
      });

      await deleteDoc(doc(db, "products", product.id));
    } catch (error) {
      console.error("Unable to delete product:", error);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#ffffff",
        color: "#333333",
        fontFamily: "Times New Roman, serif",
        padding: isMax768 ? "10px" : undefined,
      }}
    >
      <div style={{ padding: isMax480 ? "12px" : isMax768 ? "18px" : "32px" }}>
        {/* Heading */}
        <div style={{ marginBottom: "24px" }}>
          <h1
            style={{
              fontSize: "32px",
              fontWeight: 600,
              letterSpacing: "-1px",
              margin: "0 0 8px 0",
              lineHeight: "1.2",
              color: "#000000",
              fontFamily: "Times New Roman, serif",
            }}
          >
            Products
          </h1>
          <p
            style={{
              color: "#9ca3af",
              fontSize: "16px",
              margin: "0",
              fontWeight: 400,
              lineHeight: "1.5",
            }}
          >
            Manage your t-shirt catalog. Published products show on the shop (same browser). Check &quot;Published on shop&quot; when saving.
          </p>
        </div>

        {/* Main Container - Light Background */}
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #000000",
            borderRadius: isMax768 ? "12px" : "16px",
            padding: isMax768 ? "16px" : "24px",
            marginTop: "32px",
          }}
        >
          {/* Search and Buttons Row */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: isMax768 ? "stretch" : "center",
              flexDirection: isMax768 ? "column" : "row",
              justifyContent: "space-between",
              gap: isMax768 ? "14px" : "24px",
            }}
          >
            <div
              style={{
                position: "relative",
                minWidth: 0,
                flex: 1,
                width: "100%",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: "16px",
                  display: "flex",
                  alignItems: "center",
                  color: "#7f7f7f",
                }}
              >
                <HiOutlineMagnifyingGlass size={18} color="#000000" />
              </div>
              <input
                type="search"
                placeholder="Search products..."
                style={{
                  width: "100%",
                  borderRadius: "16px",
                  border: "1px solid #7f7f7f",
                  background: "#ffffff",
                  color: "#000000",
                  padding: "12px 16px 12px 44px",
                  fontSize: "16px",
                  outline: "none",
                  minHeight: "48px",
                  fontFamily: "Times New Roman, serif",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
                width: isMax768 ? "100%" : undefined,
              }}
            >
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
            </div>
          </div>

          {/* Category Filter Buttons */}
          <div
            style={{
              marginTop: "24px",
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            {[
              { id: "All", name: "All" },
              ...categoryItems,
            ].map((category) => {
              const selected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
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

          {productItems.length === 0 ? (
            <div
              style={{
                marginTop: "32px",
                padding: "50px 0",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#000000",
                  marginBottom: "16px",
                }}
              >
                <HiOutlineShoppingBag size={48} />
              </div>
              <h2
                style={{
                  fontSize: "28px",
                  fontWeight: 600,
                  margin: "0 0 12px 0",
                  color: "#000000",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                No products yet
              </h2>
              <p
                style={{
                  margin: 0,
                  color: "#7f7f7f",
                  fontSize: "15px",
                  lineHeight: 1.8,
                  fontFamily: "Times New Roman, serif",
                  textAlign: "center",
                }}
              >
                Add a product here.
              </p>
            </div>
          ) : filteredProductItems.length === 0 ? (
            <div
              style={{
                marginTop: "32px",
                padding: "50px 0",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#000000",
                  marginBottom: "16px",
                }}
              >
                <HiOutlineShoppingBag size={48} />
              </div>
              <h2
                style={{
                  fontSize: "28px",
                  fontWeight: 600,
                  margin: "0 0 12px 0",
                  color: "#000000",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                No products found
              </h2>
              <p
                style={{
                  margin: 0,
                  color: "#7f7f7f",
                  fontSize: "15px",
                  lineHeight: 1.8,
                  fontFamily: "Times New Roman, serif",
                  textAlign: "center",
                }}
              >
                No products are assigned to this category.
              </p>
            </div>
          ) : (
            <div
              style={{
                marginTop: "32px",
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
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "920px",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: "#f5f5f5",
                      color: "#000000",
                      textAlign: "left",
                      fontSize: "14px",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      borderBottom: "1px solid #7f7f7f",
                    }}
                  >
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
                  {filteredProductItems.map(product => (
                    <tr
                      key={product.id}
                      style={{
                        background: "#ffffff",
                        borderBottom: "1px solid #e5e5e5",
                      }}
                    >
                      <td
                        style={{
                          padding: "16px 20px",
                          verticalAlign: "middle",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "16px",
                          }}
                        >
                          {(product.thumbnail || product.galleryImages?.[0]) ? (
                            <img
                              src={product.thumbnail || product.galleryImages[0]}
                              alt={product.name || product.title || "Product"}
                              style={{
                                width: "68px",
                                height: "68px",
                                flexShrink: 0,
                                objectFit: "cover",
                                borderRadius: "10px",
                                border: "1px solid #e5e5e5",
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: "68px",
                                height: "68px",
                                flexShrink: 0,
                                borderRadius: "10px",
                                background: "#f5f5f5",
                                border: "1px solid #e5e5e5",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#7f7f7f",
                                fontSize: "12px",
                                fontWeight: 700,
                              }}
                            >
                              IMG
                            </div>
                          )}
                          <div>
                            <div
                              style={{
                                fontWeight: 700,
                                fontSize: "14px",
                                color: "#000000",
                              }}
                            >
                              {product.name || product.title || "Untitled product"}
                            </div>
                            <div
                              style={{
                                color: "#7f7f7f",
                                fontSize: "12px",
                                marginTop: "4px",
                              }}
                            >
                              {product.slug || product.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "16px 20px",
                          verticalAlign: "middle",
                          color: "#000000",
                          fontSize: "14px",
                        }}
                      >
                        {product.categoryId || product.category || "—"}
                      </td>
                      <td
                        style={{
                          padding: "16px 20px",
                          verticalAlign: "middle",
                          color: "#000000",
                          fontWeight: 700,
                          fontSize: "14px",
                        }}
                      >
                        {formatProductPrice(product.price)}
                      </td>
                      <td
                        style={{
                          padding: "16px 20px",
                          verticalAlign: "middle",
                          color: "#000000",
                          fontSize: "14px",
                        }}
                      >
                        {getProductStock(product)}
                      </td>
                      <td
                        style={{
                          padding: "16px 20px",
                          verticalAlign: "middle",
                          color: "#000000",
                          fontSize: "14px",
                        }}
                      >
                        {getProductSizes(product)}
                      </td>
                      <td
                        style={{
                          padding: "16px 20px",
                          verticalAlign: "middle",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: "999px",
                            background: "#f0fdf4",
                            color: "#166534",
                            padding: "8px 16px",
                            fontSize: "12px",
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            border: "1px solid #bbf7d0",
                          }}
                        >
                          {product.status || "—"}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "16px 20px",
                          verticalAlign: "middle",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "14px",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setShowModal(true);
                            }}
                            style={{
                              border: "none",
                              background: "transparent",
                              color: "#000000",
                              cursor: "pointer",
                              padding: "8px",
                              display: "flex",
                              alignItems: "center",
                              borderRadius: "6px",
                              transition: "all 0.2s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.background = "#f5f5f5";
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = "transparent";
                            }}
                          >
                            <HiOutlinePencilSquare size={18} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            style={{
                              border: "none",
                              background: "transparent",
                              color: "#000000",
                              cursor: "pointer",
                              padding: "8px",
                              display: "flex",
                              alignItems: "center",
                              borderRadius: "6px",
                              transition: "all 0.2s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.background = "#f5f5f5";
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = "transparent";
                            }}
                          >
                            <HiOutlineTrash size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {showModal && (
          <ProductForm
            key={editingProduct?.id || "new-product"}
            product={editingProduct}
            categories={categoryItems}
            onClose={() => {
              setShowModal(false);
              setEditingProduct(null);
            }}
          />
        )}
      </div>
    </div>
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
  };

  const removeColor = (index) => {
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

      const uploadedUrls = [];
      const productFolderName = getProductImageFolderName(productData.name);
      const categoryFolder = getProductImageFolderName(categoryName);
      const subCategoryFolder = getProductImageFolderName(subCategoryName);
      const imageFolderPath = `products/${categoryFolder}/${subCategoryFolder}/${productFolderName}`;

      for (const [index, image] of galleryImages.entries()) {
        if (!image.file) {
          uploadedUrls.push(image.url);
          continue;
        }

        const fileName = `${image.file.lastModified}-${index}-${image.file.name}`;
        const storageRef = ref(storage, `${imageFolderPath}/${fileName}`);

        await uploadBytes(storageRef, image.file);
        uploadedUrls.push(await getDownloadURL(storageRef));
      }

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
        thumbnail: uploadedUrls.includes(productData.thumbnail)
          ? productData.thumbnail
          : uploadedUrls[0] || "",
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
                        <img
                          src={image.preview}
                          alt={`Product preview ${index + 1}`}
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

            {productData.colors.map(
              (color, index) => (
                <div
                  key={index}
                  style={{
                    marginTop: "16px",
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
                      handleColorChange(
                        index,
                        "colorName",
                        e.target.value
                      )
                    }
                  />

                  <input
                    style={inputStyle}
                    placeholder="#FF0000"
                    value={color.colorCode}
                    onChange={(e) =>
                      handleColorChange(
                        index,
                        "colorCode",
                        e.target.value
                      )
                    }
                  />

                  <button
                    onClick={() =>
                      removeColor(index)
                    }
                  >
                    Remove
                  </button>
                </div>
              )
            )}

            <button
              onClick={addColor}
              style={{
                marginTop: "16px",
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
