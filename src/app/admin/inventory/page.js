"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { HiOutlineArchiveBox, HiOutlineExclamationTriangle } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminToolbar from "@/components/admin/common/AdminToolbar";
import AdminSearch from "@/components/admin/common/AdminSearch";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import EmptyState from "@/components/admin/common/EmptyState";
import LoadingState from "@/components/admin/common/LoadingState";

const inputStyle = {
  width: "88px",
  height: "36px",
  border: "1px solid #7f7f7f",
  borderRadius: "9px",
  padding: "0 10px",
  background: "#ffffff",
  color: "#111111",
  fontFamily: "Times New Roman, serif",
};

const getStockTotal = (product) => {
  if (Array.isArray(product.variants) && product.variants.length) {
    return product.variants.reduce((total, variant) => total + (Number(variant.stock) || 0), 0);
  }

  return Number(product.stock) || 0;
};

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [savingKey, setSavingKey] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const productsQuery = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        setProducts(snapshot.docs.map((productDoc) => ({ id: productDoc.id, ...productDoc.data() })));
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load inventory:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const rows = useMemo(() => {
    return products.flatMap((product) => {
      if (Array.isArray(product.variants) && product.variants.length) {
        return product.variants.map((variant, index) => ({
          key: `${product.id}-${index}`,
          product,
          variant,
          variantIndex: index,
          sku: variant.sku || product.sku || product.id,
          label: `${variant.color || "Default"} / ${variant.size || "One size"}`,
          stock: Number(variant.stock) || 0,
        }));
      }

      return [{
        key: `${product.id}-base`,
        product,
        variant: null,
        variantIndex: -1,
        sku: product.sku || product.id,
        label: "Base stock",
        stock: Number(product.stock) || 0,
      }];
    });
  }, [products]);

  const filteredRows = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return rows;

    return rows.filter((row) =>
      (row.product.name || row.product.title || "")
        .toLowerCase()
        .includes(term)
    );
  }, [rows, searchTerm]);

  const lowStockRows = filteredRows.filter((row) => row.stock <= 5);
  const filteredProductCount = useMemo(
    () => new Set(filteredRows.map((row) => row.product.id)).size,
    [filteredRows]
  );

  const updateStock = async (row, stockValue) => {
    const nextStock = Math.max(0, Number(stockValue) || 0);
    setSavingKey(row.key);

    try {
      if (row.variantIndex >= 0) {
        const nextVariants = [...(row.product.variants || [])];
        nextVariants[row.variantIndex] = {
          ...nextVariants[row.variantIndex],
          stock: nextStock,
        };

        await updateDoc(doc(db, "products", row.product.id), {
          variants: nextVariants,
          stock: nextVariants.reduce((total, variant) => total + (Number(variant.stock) || 0), 0),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, "products", row.product.id), {
          stock: nextStock,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      console.error("Unable to update stock:", error);
      alert("Unable to update stock.");
    } finally {
      setSavingKey("");
    }
  };

  return (
    <AdminPage
      title="Inventory"
      description="Manage your inventory. Track and update stock by product variant."
      bodyStyle={{ background: "#ffffff", border: "1px solid #000000", borderRadius: "16px", padding: "24px", marginTop: "32px" }}
      actions={(
        <>
          <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Inventory" }]} />
          <AdminToolbar style={{ gap: "16px", justifyContent: "space-between", marginTop: "8px" }}>
            <AdminSearch value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search products..." containerStyle={{ maxWidth: "360px" }} />
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", width: "auto" }}>
              <Stat icon={<HiOutlineArchiveBox size={22} />} label="Products" value={filteredProductCount} />
              <Stat icon={<HiOutlineExclamationTriangle size={22} />} label="Low stock" value={lowStockRows.length} />
            </div>
          </AdminToolbar>
        </>
      )}
    >
      {loading ? (
        <LoadingState message="Loading inventory..." />
      ) : filteredRows.length === 0 ? (
        <EmptyState title="No inventory entries" description="Products and variants will appear here as soon as they are created." icon={HiOutlineArchiveBox} />
      ) : (
        <section style={{ border: "1px solid #111111", borderRadius: "16px", overflowX: "auto" }}>
          <table style={{ width: "100%", minWidth: "900px", borderCollapse: "collapse" }}>
            <thead style={{ background: "#f5f5f5" }}>
              <tr>
                {["Product", "Variant", "SKU", "Total Product Stock", "Variant Stock", "Save"].map((heading) => (
                  <th key={heading} style={{ padding: "14px", textAlign: "left" }}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.key} style={{ borderTop: "1px solid #eeeeee", background: row.stock <= 5 ? "#fff7ed" : "#ffffff" }}>
                  <td style={{ padding: "14px", fontWeight: 700 }}>{row.product.name || row.product.title || "Untitled product"}</td>
                  <td style={{ padding: "14px" }}>{row.label}</td>
                  <td style={{ padding: "14px" }}>{row.sku}</td>
                  <td style={{ padding: "14px" }}>{getStockTotal(row.product)}</td>
                  <td style={{ padding: "14px" }}>
                    <input
                      type="number"
                      min="0"
                      defaultValue={row.stock}
                      onBlur={(event) => updateStock(row, event.target.value)}
                      style={inputStyle}
                    />
                  </td>
                  <td style={{ padding: "14px", color: "#666666" }}>{savingKey === row.key ? "Saving..." : "Blur field to save"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </AdminPage>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div style={{ minWidth: "130px", height: "48px", border: "1px solid #7f7f7f", borderRadius: "12px", padding: "0 12px", display: "flex", alignItems: "center", gap: "10px" }}>
      {icon}
      <div>
        <div style={{ fontSize: "12px", color: "#666666" }}>{label}</div>
        <strong style={{ fontSize: "20px" }}>{value}</strong>
      </div>
    </div>
  );
}
