"use client";

import { useEffect, useMemo, useState } from "react";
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
import { HiOutlineMagnifyingGlass, HiOutlinePhoto, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { db } from "@/lib/firebase";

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
      (snapshot) => setBanners(snapshot.docs.map((bannerDoc) => ({ id: bannerDoc.id, ...bannerDoc.data() }))),
      (error) => console.error("Unable to load banners:", error)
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

  const deleteBanner = async (bannerId) => {
    if (!window.confirm("Delete this banner?")) return;
    await deleteDoc(doc(db, "banners", bannerId));
  };

  return (
    <main style={{ minHeight: "100vh", padding: "32px", background: "#ffffff", color: "#111111", fontFamily: "Times New Roman, serif" }}>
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
          Banners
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
          Manage campaign images and links for storefront placements.
        </p>
      </div>
      <div style={{ border: "1px solid #111111", borderRadius: "16px", padding: "20px", marginBottom: "24px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "18px", marginBottom: "24px" }}>
          <div style={{ position: "relative", minWidth: 0, flex: 1, width: "100%" }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: "16px", display: "flex", alignItems: "center", color: "#7f7f7f" }}>
              <HiOutlineMagnifyingGlass size={18} color="#000000" />
            </div>
            <input
              type="search"
              placeholder="Search banners..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              style={{
                width: "100%",
                borderRadius: "16px",
                border: "1px solid #7f7f7f",
                background: "#ffffff",
                color: "#111111",
                padding: "12px 16px 12px 44px",
                fontSize: "16px",
                outline: "none",
                minHeight: "48px",
                fontFamily: "Times New Roman, serif",
              }}
            />
          </div>

          <button
            type="submit"
            form="banner-form"
            disabled={saving}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              borderRadius: "16px",
              background: "#111111",
              color: "#ffffff",
              padding: "12px 22px",
              fontSize: "16px",
              fontWeight: 600,
              border: "1px solid #111111",
              cursor: "pointer",
              minHeight: "48px",
            }}
          >
          <HiOutlinePlus size={18} />
          {saving ? "Saving..." : "Add Banner"}
          </button>
        </div>
        <form id="banner-form" onSubmit={createBanner} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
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
    </div>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px" }}>
        {filteredBanners.map((banner) => (
          <article key={banner.id} style={{ border: "1px solid #7f7f7f", borderRadius: "14px", overflow: "hidden" }}>
            <div style={{ aspectRatio: "16 / 9", background: "#f3f3f3", display: "grid", placeItems: "center" }}>
              {banner.imageUrl ? (
                <img src={banner.imageUrl} alt={banner.title || "Banner"} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
                <button type="button" onClick={() => deleteBanner(banner.id)} style={{ ...inputStyle, width: "44px", color: "#b91c1c" }} aria-label="Delete banner">
                  <HiOutlineTrash size={18} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
