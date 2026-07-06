"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { HiOutlineArchiveBox, HiOutlineExclamationTriangle, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { db } from "@/lib/firebase";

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

  useEffect(() => {
    const productsQuery = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => setProducts(snapshot.docs.map((productDoc) => ({ id: productDoc.id, ...productDoc.data() }))),
      (error) => console.error("Unable to load inventory:", error)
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
    <main style={{ minHeight: "100vh", padding: "32px", background: "#ffffff", color: "#111111", fontFamily: "Times New Roman, serif" }}>
      <header style={{ marginBottom: "24px" }}>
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
            Inventory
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
            Manage your inventory. Track and update stock by product variant.
          </p>
        </div>
      </header>

      <section style={{ border: "1px solid #111111", borderRadius: "16px", overflowX: "auto" }}>
        <div
          style={{
            padding: "20px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "18px",
            borderBottom: "1px solid #eeeeee",
          }}
        >
          <div style={{ position: "relative", minWidth: 0, flex: 1, width: "100%" }}>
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

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", width: "auto" }}>
            <Stat icon={<HiOutlineArchiveBox size={22} />} label="Products" value={filteredProductCount} />
            <Stat icon={<HiOutlineExclamationTriangle size={22} />} label="Low stock" value={lowStockRows.length} />
          </div>
        </div>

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
        {filteredRows.length === 0 && (
          <div style={{ minHeight: "240px", display: "grid", placeItems: "center", color: "#666666" }}>
            No products available for inventory tracking.
          </div>
        )}
      </section>
    </main>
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
