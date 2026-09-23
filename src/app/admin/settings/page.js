"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import LoadingState from "@/components/admin/common/LoadingState";
import FormRow from "@/components/admin/form/FormRow";
import FieldColumn from "@/components/admin/form/FieldColumn";

const inputStyle = {
  width: "100%",
  minHeight: "42px",
  border: "1px solid #7f7f7f",
  borderRadius: "10px",
  padding: "10px 12px",
  background: "#ffffff",
  color: "#111111",
  fontFamily: "Times New Roman, serif",
};

export default function Settings() {
  const [form, setForm] = useState({
    storeName: "CARPE DIEM",
    supportEmail: "",
    supportPhone: "",
    whatsappNumber: "",
    freeShippingThreshold: "999",
    maintenanceMode: false,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      try {
        const snapshot = await getDoc(doc(db, "settings", "store"));
        if (snapshot.exists()) {
          setForm((current) => ({ ...current, ...snapshot.data() }));
        }
      } catch (error) {
        console.error("Unable to load settings:", error);
        setMessage(error.message || "Unable to load settings.");
      } finally {
        setLoading(false);
      }
    };

    loadSettings().catch((error) => console.error("Unable to load settings:", error));
  }, []);

  const saveSettings = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await setDoc(doc(db, "settings", "store"), {
        ...form,
        freeShippingThreshold: Number(form.freeShippingThreshold || 0),
        updatedAt: serverTimestamp(),
      }, { merge: true });
      setMessage("Settings saved.");
    } catch (error) {
      setMessage(error.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage
      title="Settings"
      description="Manage store-level contact and checkout configuration."
      actions={(
        <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Settings" }]} />
      )}
    >
      {loading ? (
        <LoadingState message="Loading settings..." />
      ) : (
        <form onSubmit={saveSettings} style={{ maxWidth: "760px", border: "1px solid #111111", borderRadius: "16px", padding: "24px" }}>
          <FormRow bottomSpace={16}>
          <FieldColumn placeholder="Store name" value={form.storeName} onChange={(event) => setForm((prev) => ({ ...prev, storeName: event.target.value }))} inputStyle={inputStyle} />
          <FieldColumn type="email" placeholder="Support email" value={form.supportEmail} onChange={(event) => setForm((prev) => ({ ...prev, supportEmail: event.target.value }))} inputStyle={inputStyle} />
          <FieldColumn placeholder="Support phone" value={form.supportPhone} onChange={(event) => setForm((prev) => ({ ...prev, supportPhone: event.target.value }))} inputStyle={inputStyle} />
          <FieldColumn placeholder="WhatsApp number with country code" value={form.whatsappNumber} onChange={(event) => setForm((prev) => ({ ...prev, whatsappNumber: event.target.value }))} inputStyle={inputStyle} />
          <FieldColumn type="number" placeholder="Free shipping threshold" value={form.freeShippingThreshold} onChange={(event) => setForm((prev) => ({ ...prev, freeShippingThreshold: event.target.value }))} inputStyle={inputStyle} />
          </FormRow>
          <label style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <input type="checkbox" checked={form.maintenanceMode} onChange={(event) => setForm((prev) => ({ ...prev, maintenanceMode: event.target.checked }))} />
            Maintenance mode
          </label>
          <button type="submit" disabled={saving} style={{ height: "44px", border: "none", borderRadius: "10px", background: "#111111", color: "#ffffff" }}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
          {message && <p style={{ margin: 0 }}>{message}</p>}
        </form>
      )}
    </AdminPage>
  );
}
