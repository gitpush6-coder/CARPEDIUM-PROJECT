"use client";

import { useState, useEffect, useMemo } from "react";
import {
  HiOutlineMagnifyingGlass,
  HiOutlinePlus,
  HiOutlineRectangleStack,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";

import { db } from "@/lib/firebase";

import {
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  collection,
  serverTimestamp,
  getDocs,
} from "firebase/firestore";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminToolbar from "@/components/admin/common/AdminToolbar";
import AdminSearch from "@/components/admin/common/AdminSearch";
import EmptyState from "@/components/admin/common/EmptyState";
import LoadingState from "@/components/admin/common/LoadingState";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import DeleteDialog from "@/components/admin/common/DeleteDialog";

export default function CategoriesPage() {
  const [showModal, setShowModal] = useState(false);
  const [categoryItems, setCategoryItems] = useState([]);
  const [editingCategory, setEditingCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [pendingDeleteName, setPendingDeleteName] = useState("");

  const filteredCategories = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return categoryItems;

    return categoryItems.filter((category) => {
      const haystack = [
        category.name,
        category.slug,
        category.description,
        ...(category.subcategories || []).map((sub) => sub.name),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [categoryItems, searchTerm]);

  const requestDeleteCategory = (category) => {
    setPendingDeleteId(category.id);
    setPendingDeleteName(category.name);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteCategory = async () => {
    if (!pendingDeleteId) return;

    try {
      await deleteDoc(doc(db, "categories", pendingDeleteId));
      await loadCategories();
    } catch (error) {
      console.error("Error deleting category:", error);
      alert("Failed to delete category.");
    } finally {
      setPendingDeleteId(null);
      setPendingDeleteName("");
      setDeleteDialogOpen(false);
    }
  };

  const loadCategories = async () => {
    try {
      const snapshot = await getDocs(collection(db, "categories"));

      const data = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      setCategoryItems(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories().catch((error) => console.error("Error loading categories:", error));
  }, []);

  return (
    <>
      <AdminPage
        title="Categories"
        description="Organize products by collection - Men, Women, Couple & more."
        bodyStyle={{
          background: "#ffffff",
          border: "1px solid #000000",
          borderRadius: "16px",
          padding: "24px",
          marginTop: "32px",
        }}
        actions={(
          <>
            <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Categories" }]} />
            <AdminToolbar style={{ gap: "24px", justifyContent: "space-between", marginTop: "8px" }}>
              <AdminSearch
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search categories..."
                containerStyle={{ maxWidth: "100%" }}
              />

              <button
                type="button"
                onClick={() => setShowModal(true)}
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
                Add Category
              </button>
            </AdminToolbar>
          </>
        )}
      >
        {loading ? (
          <LoadingState message="Loading categories..." />
        ) : categoryItems.length === 0 ? (
          <EmptyState title="No categories yet" description="Add a category — e.g. T-Shirts, Jeans, Caps, Shoes." icon={HiOutlineRectangleStack} />
        ) : filteredCategories.length === 0 ? (
          <EmptyState title="No categories found" description="No categories match your search." icon={HiOutlineMagnifyingGlass} />
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "20px",
              marginTop: "24px",
              justifyContent: "flex-start",
            }}
          >
            {filteredCategories.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "18px",
                  padding: "16px",
                  borderRadius: "16px",
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  minHeight: "96px",
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: "12px",
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "16px",
                            fontWeight: 700,
                            color: "#000000",
                          }}
                        >
                          {item.name}
                        </div>

                        <div
                          style={{
                            color: "#7f7f7f",
                            fontSize: "12px",
                            marginTop: "8px",
                          }}
                        >
                          {item.slug}
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          flexShrink: 0,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategory(item);
                            setShowModal(true);
                          }}
                          style={{
                            border: "none",
                            background: "#f5f5f5",
                            color: "#000000",
                            cursor: "pointer",
                            padding: "8px",
                            display: "flex",
                            alignItems: "center",
                            borderRadius: "6px",
                            transition: "all 0.2s ease",
                          }}
                        >
                          <HiOutlinePencilSquare size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => requestDeleteCategory(item)}
                          style={{
                            border: "none",
                            background: "#f5f5f5",
                            color: "#000000",
                            cursor: "pointer",
                            padding: "8px",
                            display: "flex",
                            alignItems: "center",
                            borderRadius: "6px",
                            transition: "all 0.2s ease",
                          }}
                        >
                          <HiOutlineTrash size={18} />
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        fontSize: "14px",
                        color: "#555",
                        textAlign: "justify",
                        lineHeight: 1.45,
                        overflow: "hidden",
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                      }}
                    >
                      {item.description}
                    </div>
                    {item.subcategories?.length ? (
                      <div style={{ marginTop: "12px", fontSize: "13px", color: "#374151" }}>
                        <strong>Subcategories:</strong> {item.subcategories.map((sub) => sub.name).join(", ")}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminPage>

      <DeleteDialog
        isOpen={deleteDialogOpen}
        title={`Delete "${pendingDeleteName}"?`}
        message="This will permanently remove the selected category from the catalog."
        confirmLabel="Delete"
        onConfirm={confirmDeleteCategory}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPendingDeleteId(null);
          setPendingDeleteName("");
        }}
      />

      {showModal && (
        <CategoryForm
          key={editingCategory?.id || "new-category"}
          onClose={() => {
            setShowModal(false);
            setEditingCategory(null);
          }}
          loadCategories={loadCategories}
          categoryItems={categoryItems}
          editingCategory={editingCategory}
        />
      )}
    </>
  );
}

function CategoryForm({
  onClose = () => { },
  loadCategories,
  categoryItems,
  editingCategory,
}) {
  const [name, setName] = useState(editingCategory?.name || "");
  const [slug, setSlug] = useState(editingCategory?.slug || "");
  const [description, setDescription] = useState(editingCategory?.description || "");
  const [subcategories, setSubcategories] = useState(editingCategory?.subcategories || []);
  const [saving, setSaving] = useState(false);

  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .replace(/[\s.\/';\[\]]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const handleNameChange = (e) => {
    const newName = e.target.value;
    setName(newName);
    setSlug(generateSlug(newName));
  };

  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const titleCaseCategory = (str) => {
    if (!str) return str;
    return str
      .split(",")
      .map((part) =>
        part
          .trim()
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(" ")
      )
      .join(", ");
  };

  const generateSubcategoryId = () =>
    `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const handleCreateCategory = async () => {
    if (!name.trim()) {
      alert("Category name is required.");
      return;
    }

    try {
      setSaving(true);

      const exists = categoryItems.some(
        (item) =>
          item.name.toLowerCase() === titleCaseCategory(name.trim()).toLowerCase() &&
          item.id !== editingCategory?.id
      );

      if (exists) {
        alert("Category already exists.");
        return;
      }

      const categoryPayload = {
        name: titleCaseCategory(name.trim()),
        slug:
          slug.trim() ||
          name.trim().toLowerCase().replace(/\s+/g, "-"),
        description: capitalizeFirstLetter(description.trim()),
        subcategories,
      };

      if (editingCategory) {
        await updateDoc(
          doc(db, "categories", editingCategory.id),
          categoryPayload
        );
      } else {
        await addDoc(collection(db, "categories"), {
          ...categoryPayload,
          createdAt: serverTimestamp(),
        });
      }

      if (loadCategories) {
        await loadCategories();
      }

      setName("");
      setSlug("");
      setDescription("");
      setSubcategories([]);

      onClose();
    } catch (error) {
      console.error("Error creating category:", error);
      alert("Failed to create category.");
    } finally {
      setSaving(false);
    }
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
        alignItems: "center",
        zIndex: 9999,
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "780px",
          maxWidth: "100%",
          maxHeight: "92vh",
          overflowY: "auto",
          background: "#ffffff",
          borderRadius: "20px",
          border: "1px solid #7f7f7f",
          boxShadow: "0 18px 60px rgba(0, 0, 0, 0.14)",
          color: "#000000",
          fontFamily: "Times New Roman, serif",
        }}
      >
        <div
          style={{
            padding: "20px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
            {editingCategory
              ? "Edit Category"
              : "Add New Category"}
          </h2>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#000000", cursor: "pointer" }}>
            <HiOutlineXMark size={22} />
          </button>
        </div>

        <div style={{ padding: "24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px 16px" }}>
            <div style={{ gridColumn: "1 / span 2" }}>
              <label style={labelStyle}>Category Name</label>
              <input
                style={inputStyle}
                placeholder="T-Shirts"
                value={name}
                onChange={handleNameChange}
              />
            </div>
            <div style={{ gridColumn: "1 / span 2" }}>
              <label style={labelStyle}>Slug</label>
              <input
                style={inputStyle}
                placeholder="t-shirts"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </div>
            <div style={{ gridColumn: "1 / span 2" }}>
              <label style={labelStyle}>Description</label>
              <textarea
                rows={4}
                placeholder="Describe this category"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{
                  width: "100%",
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  borderRadius: "14px",
                  padding: "14px",
                  color: "#000000",
                  resize: "vertical",
                  outline: "none",
                  fontFamily: "Times New Roman, serif",
                }}
              />
            </div>
            <div style={{ gridColumn: "1 / span 2" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <label style={labelStyle}>Subcategories</label>
                <button
                  type="button"
                  onClick={() =>
                    setSubcategories((prev) => [
                      ...prev,
                      {
                        id: generateSubcategoryId(),
                        name: "",
                        slug: "",
                      },
                    ])
                  }
                  style={{
                    border: "none",
                    background: "#111827",
                    color: "#ffffff",
                    borderRadius: "12px",
                    padding: "10px 16px",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                >
                  Add Subcategory
                </button>
              </div>
              {subcategories.map((sub, index) => (
                <div
                  key={sub.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    gap: "10px",
                    marginBottom: "10px",
                  }}
                >
                  <div style={{ display: "grid", gap: "10px" }}>
                    <input
                      style={inputStyle}
                      placeholder="Subcategory name"
                      value={sub.name}
                      onChange={(e) => {
                        const value = e.target.value;
                        setSubcategories((prev) =>
                          prev.map((item, i) =>
                            i === index
                              ? {
                                  ...item,
                                  name: value,
                                  slug: value
                                    .toLowerCase()
                                    .replace(/\s+/g, "-")
                                    .replace(/[^a-z0-9-]/g, ""),
                                }
                              : item
                          )
                        );
                      }}
                    />
                    <input
                      style={inputStyle}
                      placeholder="Subcategory slug"
                      value={sub.slug}
                      onChange={(e) => {
                        const value = e.target.value;
                        setSubcategories((prev) =>
                          prev.map((item, i) =>
                            i === index ? { ...item, slug: value } : item
                          )
                        );
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSubcategories((prev) =>
                        prev.filter((_, i) => i !== index)
                      )
                    }
                    style={{
                      border: "none",
                      background: "#ef4444",
                      color: "#ffffff",
                      borderRadius: "12px",
                      padding: "0 12px",
                      cursor: "pointer",
                      fontSize: "14px",
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: "28px",
              borderTop: "1px solid #e5e7eb",
              paddingTop: "18px",
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
            }}>
            <button
              onClick={onClose}
              style={{
                height: "42px",
                padding: "0 20px",
                background: "#ffffff",
                color: "#000000",
                border: "1px solid #7f7f7f",
                borderRadius: "12px",
                cursor: "pointer"
              }}>
              Cancel
            </button>
            <button
              onClick={handleCreateCategory}
              disabled={saving}
              style={{
                height: "42px",
                padding: "0 22px",
                border: "none",
                borderRadius: "12px",
                background: saving ? "#6b7280" : "#111827",
                color: "#ffffff",
                fontWeight: 700,
                cursor: saving ? "not-allowed" : "pointer",
              }}
            >
              {
                 saving
                  ? editingCategory
                    ? "Updating..."
                    : "Creating..."
                  : editingCategory
                    ? "Update Category"
                    : "Create Category"
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
