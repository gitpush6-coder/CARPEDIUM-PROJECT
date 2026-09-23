"use client";

import { useEffect, useMemo, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { HiOutlineBuildingStorefront, HiOutlineTrash } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminSearch from "@/components/admin/common/AdminSearch";
import AdminPrimaryButton from "@/components/admin/common/AdminPrimaryButton";
import AdminFormModal from "@/components/admin/form/AdminFormModal";
import AdminTable from "@/components/admin/common/AdminTable";
import EmptyState from "@/components/admin/common/EmptyState";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import LoadingState from "@/components/admin/common/LoadingState";
import DeleteDialog from "@/components/admin/common/DeleteDialog";
import FormRow from "@/components/admin/form/FormRow";
import FieldColumn from "@/components/admin/form/FieldColumn";

const emptyBrand = { name: "", slug: "", description: "", active: true };

const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState(emptyBrand);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  useEffect(() => {
    const brandsQuery = query(collection(db, "brands"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(
      brandsQuery,
      (snapshot) => {
        setBrands(snapshot.docs.map((brandDoc) => ({ id: brandDoc.id, ...brandDoc.data() })));
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load brands:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const visibleBrands = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return brands;
    return brands.filter((brand) => [brand.name, brand.slug, brand.description].filter(Boolean).join(" ").toLowerCase().includes(term));
  }, [brands, searchTerm]);

  const saveBrand = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, "brands"), {
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim() || slugify(form.name),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setForm(emptyBrand);
      setShowModal(false);
    } catch (error) {
      alert(error.message || "Unable to save brand.");
    } finally {
      setSaving(false);
    }
  };

  const toggleBrand = async (brand) => {
    await updateDoc(doc(db, "brands", brand.id), {
      active: !brand.active,
      updatedAt: serverTimestamp(),
    });
  };

  const requestDeleteBrand = (brandId) => {
    setPendingDeleteId(brandId);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteBrand = async () => {
    if (!pendingDeleteId) return;

    try {
      await deleteDoc(doc(db, "brands", pendingDeleteId));
    } catch (error) {
      console.error("Unable to delete brand:", error);
      alert("Unable to delete brand.");
    } finally {
      setPendingDeleteId(null);
      setDeleteDialogOpen(false);
    }
  };

  return (
    <AdminPage
      title="Brands"
      description="Manage brand labels used for catalog filtering and product cards."
      actions={(
        <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Brands" }]} />
      )}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", width: "100%", marginTop: "8px" }}>
        <AdminSearch value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search brands..." />
        <AdminPrimaryButton type="button" onClick={() => setShowModal(true)}>
          Add Brand
        </AdminPrimaryButton>
      </div>

      <AdminFormModal
        isOpen={showModal}
        title="Add brand"
        submitButtonText={saving ? "Saving..." : "Add Brand"}
        loading={saving}
        onSubmit={saveBrand}
        onClose={() => setShowModal(false)}
      >
        <form id="brand-form" onSubmit={saveBrand}>
          <FormRow>
            <FieldColumn
              label="Brand name"
              name="name"
              value={form.name}
              placeholder="Brand name"
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value, slug: slugify(event.target.value) }))}
              required
            />
            <FieldColumn
              label="Brand slug"
              name="slug"
              value={form.slug}
              placeholder="brand-slug"
              onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
            />
            <FieldColumn
              label="Description"
              name="description"
              value={form.description}
              placeholder="Description"
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </FormRow>
        </form>
      </AdminFormModal>

      {loading ? (
        <LoadingState message="Loading brands..." />
      ) : visibleBrands.length === 0 ? (
        <EmptyState title="No brands found" description="Add a brand to organize products and catalog filters." icon={HiOutlineBuildingStorefront} />
      ) : (
        <AdminTable headers={["Brand", "Slug", "Description", "Status", "Actions"]}>
          {visibleBrands.map((brand) => (
            <tr key={brand.id} style={{ borderTop: "1px solid #eeeeee" }}>
              <td style={{ padding: "14px", fontWeight: 700 }}>{brand.name}</td>
              <td style={{ padding: "14px", color: "#666666" }}>{brand.slug}</td>
              <td style={{ padding: "14px", color: "#666666" }}>{brand.description || "—"}</td>
              <td style={{ padding: "14px" }}><span style={{ color: brand.active ? "#166534" : "#991b1b", fontWeight: 700 }}>{brand.active ? "ON" : "OFF"}</span></td>
              <td style={{ padding: "14px" }}>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button type="button" onClick={() => toggleBrand(brand)} style={{ border: "1px solid #111111", background: "#ffffff", color: "#111111", borderRadius: "8px", padding: "8px 12px" }}>{brand.active ? "Disable" : "Enable"}</button>
                  <button type="button" onClick={() => requestDeleteBrand(brand.id)} aria-label="Delete brand" style={{ border: "1px solid #d1d5db", background: "#ffffff", color: "#b91c1c", borderRadius: "8px", padding: "8px 12px" }}>
                    <HiOutlineTrash size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      <DeleteDialog
        isOpen={deleteDialogOpen}
        title="Delete brand"
        message="This will permanently remove the selected brand from the catalog."
        confirmLabel="Delete"
        onConfirm={confirmDeleteBrand}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPendingDeleteId(null);
        }}
      />
    </AdminPage>
  );
}
