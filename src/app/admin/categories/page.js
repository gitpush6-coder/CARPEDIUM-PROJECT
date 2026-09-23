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
import AdminSearch from "@/components/admin/common/AdminSearch";
import AdminPrimaryButton from "@/components/admin/common/AdminPrimaryButton";
import AdminFormModal from "@/components/admin/form/AdminFormModal";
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
        actions={(
          <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Categories" }]} />
        )}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", width: "100%", marginTop: "8px" }}>
          <AdminSearch
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search categories..."
          />
          <AdminPrimaryButton type="button" onClick={() => setShowModal(true)}>
            Add Category
          </AdminPrimaryButton>
        </div>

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

      <AdminFormModal
        isOpen={showModal}
        title={editingCategory ? "Edit category" : "Add category"}
        submitButtonText={editingCategory ? "Update Category" : "Create Category"}
        formId="category-form"
        onClose={() => {
          setShowModal(false);
          setEditingCategory(null);
        }}
      >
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
      </AdminFormModal>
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

  const handleCreateCategory = async (event) => {
    event.preventDefault();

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
    <form id="category-form" onSubmit={handleCreateCategory} style={{ display: "grid", gap: "24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px 16px" }}>
        <div style={{ gridColumn: "1 / span 2" }}>
          <label style={labelStyle}>Category Name</label>
          <input style={inputStyle} placeholder="T-Shirts" value={name} onChange={handleNameChange} />
        </div>
        <div style={{ gridColumn: "1 / span 2" }}>
          <label style={labelStyle}>Slug</label>
          <input style={inputStyle} placeholder="t-shirts" value={slug} onChange={(e) => setSlug(e.target.value)} />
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
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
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
            <div key={sub.id} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "10px", marginBottom: "10px" }}>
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
                      prev.map((item, i) => (i === index ? { ...item, slug: value } : item))
                    );
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => setSubcategories((prev) => prev.filter((_, i) => i !== index))}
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
    </form>
  );
}
