"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { HiOutlinePhoto, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminToolbar from "@/components/admin/common/AdminToolbar";
import AdminSearch from "@/components/admin/common/AdminSearch";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import EmptyState from "@/components/admin/common/EmptyState";
import LoadingState from "@/components/admin/common/LoadingState";
import DeleteDialog from "@/components/admin/common/DeleteDialog";

const emptyBanner = {
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "",
  position: "home",
  active: true,
};

const inputStyle = {
  width: "100%",
  height: "40px",
  border: "1px solid #7f7f7f",
  borderRadius: "10px",
  padding: "0 12px",
  background: "#ffffff",
  color: "#111111",
  fontFamily: "Times New Roman, serif",
};

export default function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(emptyBanner);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const filteredBanners = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return banners;

    return banners.filter((banner) =>
      [banner.title, banner.subtitle, banner.linkUrl, banner.position]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [banners, searchTerm]);

  useEffect(() => {
    const bannersQuery = query(collection(db, "banners"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      bannersQuery,
      (snapshot) => {
        setBanners(snapshot.docs.map((bannerDoc) => ({ id: bannerDoc.id, ...bannerDoc.data() })));
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load banners:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const createBanner = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await addDoc(collection(db, "banners"), {
        ...form,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setForm(emptyBanner);
    } catch (error) {
      console.error("Unable to create banner:", error);
      alert("Unable to create banner.");
    } finally {
      setSaving(false);
    }
  };

  const toggleBanner = async (banner) => {
    await updateDoc(doc(db, "banners", banner.id), {
      active: !banner.active,
      updatedAt: serverTimestamp(),
    });
  };

  const requestDeleteBanner = (bannerId) => {
    setPendingDeleteId(bannerId);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteBanner = async () => {
    if (!pendingDeleteId) return;

    try {
      await deleteDoc(doc(db, "banners", pendingDeleteId));
    } catch (error) {
      console.error("Unable to delete banner:", error);
      alert("Unable to delete banner.");
    } finally {
      setPendingDeleteId(null);
      setDeleteDialogOpen(false);
    }
  };

  return (
    <AdminPage
      title="Banners"
      description="Manage campaign images and links for storefront placements."
      bodyStyle={{ background: "#ffffff", border: "1px solid #000000", borderRadius: "16px", padding: "24px", marginTop: "32px" }}
      actions={(
        <>
          <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Banners" }]} />
          <AdminToolbar style={{ gap: "16px", justifyContent: "space-between", marginTop: "8px" }}>
            <AdminSearch value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search banners..." containerStyle={{ maxWidth: "360px" }} />
            <button type="submit" form="banner-form" disabled={saving} style={{ height: "44px", padding: "0 18px", border: "1px solid #111111", borderRadius: "10px", background: "#111111", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              <HiOutlinePlus size={18} />
              {saving ? "Saving..." : "Add Banner"}
            </button>
          </AdminToolbar>
        </>
      )}
    >
      <form id="banner-form" onSubmit={createBanner} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px", marginBottom: "24px" }}>
        <input placeholder="Title" value={form.title} onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))} style={inputStyle} required />
        <input placeholder="Subtitle" value={form.subtitle} onChange={(event) => setForm((prev) => ({ ...prev, subtitle: event.target.value }))} style={inputStyle} />
        <input placeholder="Image URL" value={form.imageUrl} onChange={(event) => setForm((prev) => ({ ...prev, imageUrl: event.target.value }))} style={inputStyle} required />
        <input placeholder="/products" value={form.linkUrl} onChange={(event) => setForm((prev) => ({ ...prev, linkUrl: event.target.value }))} style={inputStyle} />
        <select value={form.position} onChange={(event) => setForm((prev) => ({ ...prev, position: event.target.value }))} style={inputStyle}>
          <option value="home">Home</option>
          <option value="products">Products</option>
          <option value="header">Header</option>
        </select>
      </form>

      {loading ? (
        <LoadingState message="Loading banners..." />
      ) : filteredBanners.length === 0 ? (
        <EmptyState title="No banners found" description="Create a banner to highlight campaigns or promotions." icon={HiOutlinePhoto} />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px" }}>
          {filteredBanners.map((banner) => (
            <article key={banner.id} style={{ border: "1px solid #7f7f7f", borderRadius: "14px", overflow: "hidden" }}>
              <div style={{ aspectRatio: "16 / 9", background: "#f3f3f3", display: "grid", placeItems: "center" }}>
                {banner.imageUrl ? (
                  <Image src={banner.imageUrl} alt={banner.title || "Banner"} width={1600} height={900} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <HiOutlinePhoto size={44} />
                )}
              </div>
              <div style={{ padding: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: "18px" }}>{banner.title}</h2>
                    <p style={{ margin: "5px 0", color: "#666666" }}>{banner.subtitle || banner.linkUrl || "No subtitle"}</p>
                  </div>
                  <strong style={{ color: banner.active ? "#166534" : "#991b1b" }}>{banner.active ? "ON" : "OFF"}</strong>
                </div>
                <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
                  <button type="button" onClick={() => toggleBanner(banner)} style={inputStyle}>{banner.active ? "Disable" : "Enable"}</button>
                  <button type="button" onClick={() => requestDeleteBanner(banner.id)} style={{ ...inputStyle, width: "44px", color: "#b91c1c" }} aria-label="Delete banner"><HiOutlineTrash size={18} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <DeleteDialog
        isOpen={deleteDialogOpen}
        title="Delete banner"
        message="This will permanently remove the selected banner from storefront content."
        confirmLabel="Delete"
        onConfirm={confirmDeleteBanner}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPendingDeleteId(null);
        }}
      />
    </AdminPage>
  );
}
