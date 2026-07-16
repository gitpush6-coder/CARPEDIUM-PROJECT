"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, doc, onSnapshot, query, setDoc, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useViewportFlags } from "@/lib/useViewportFlags";
import DashboardShell from "@/components/website/account/DashboardShell";
import DashboardHomePanel from "@/components/website/account/DashboardHomePanel";
import ProfilePanel from "@/components/website/account/ProfilePanel";
import AddressesPanel from "@/components/website/account/AddressesPanel";
import CustomPrintingRequestsPanel from "@/components/website/account/CustomPrintingRequestsPanel";
import SettingsPanel from "@/components/website/account/SettingsPanel";

export default function ProfilePage() {
  const { user, loading, updateUserProfile, signOut } = useAuth();
  const { isMax768 } = useViewportFlags();
  const [orders, setOrders] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;
    const ordersQuery = query(collection(db, "orders"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => setOrders(snapshot.docs.map((orderDoc) => ({ id: orderDoc.id, ...orderDoc.data() }))),
      (error) => console.error("Unable to load profile orders:", error)
    );

    const requestsQuery = query(collection(db, "customPrintingRequests"), where("userId", "==", user.uid));
    const requestsUnsubscribe = onSnapshot(
      requestsQuery,
      (snapshot) => setCustomRequests(snapshot.docs.map((requestDoc) => ({ id: requestDoc.id, ...requestDoc.data() }))),
      (error) => console.error("Unable to load custom printing requests:", error)
    );

    return () => {
      unsubscribe();
      requestsUnsubscribe();
    };
  }, [user?.uid]);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)),
    [orders]
  );
  const profileDefaults = useMemo(() => ({
    displayName: user?.displayName || [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "",
    phone: user?.phone || "",
    address: user?.address || "",
    city: user?.city || "",
    pincode: user?.pincode || "",
    email: user?.email || "",
  }), [user]);
  const profileForm = form || profileDefaults;

  const updateField = (field, value) => {
    setForm((current) => ({
      ...(current || profileDefaults),
      [field]: value,
    }));
  };

  const saveProfile = async () => {
    setSaving(true);
    setMessage("");
    const result = await updateUserProfile(profileForm);
    if (result.success) {
      if (user?.uid) {
        await setDoc(doc(db, "users", user.uid), profileForm, { merge: true });
      }
      setMessage("Profile updated.");
    } else {
      setMessage(result.error || "Unable to update profile.");
    }
    setSaving(false);
  };

  const handleLogout = async () => {
    await signOut();
  };

  if (loading) {
    return <DashboardShell activeSection={activeSection} setActiveSection={setActiveSection} title="Loading account" description="Preparing your dashboard details." onLogout={handleLogout} isMobile={isMax768}><div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px" }}>Loading profile...</div></DashboardShell>;
  }

  if (!user) {
    return (
      <DashboardShell activeSection="dashboard" setActiveSection={() => {}} title="Sign in to continue" description="Access your account overview, orders, and custom requests after signing in." onLogout={handleLogout} isMobile={isMax768}>
        <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", textAlign: "center" }}>
          <h2 style={{ margin: "0 0 8px", fontFamily: "Times New Roman, serif", fontSize: "24px", fontWeight: 700, color: "#111111" }}>Sign in to view your profile</h2>
          <p style={{ margin: "0 0 16px", color: "#666666" }}>Your account dashboard appears here once you sign in.</p>
          <Link href="/login" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "44px", padding: "0 18px", borderRadius: "4px", background: "#111111", color: "#ffffff", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>Go to login</Link>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell activeSection={activeSection} setActiveSection={setActiveSection} title={activeSection === "dashboard" ? "Dashboard Home" : activeSection === "profile" ? "My Profile" : activeSection === "addresses" ? "Addresses" : activeSection === "orders" ? "Orders" : activeSection === "wishlist" ? "Wishlist" : activeSection === "custom-printing" ? "Custom Printing Requests" : "Settings"} description={activeSection === "dashboard" ? "Welcome back. Review your recent orders, account activity, and quick actions." : activeSection === "profile" ? "Manage your account information, contact details, and address." : activeSection === "addresses" ? "Manage your saved addresses and delivery locations." : activeSection === "orders" ? "Track your order history and current milestones." : activeSection === "wishlist" ? "Review items saved for later." : activeSection === "custom-printing" ? "Check all of your custom printing requests and quote status." : "Adjust your preferences and account security settings."} onLogout={handleLogout} isMobile={isMax768}>
      {activeSection === "dashboard" ? (
        <DashboardHomePanel user={user} orders={sortedOrders} customRequests={customRequests} />
      ) : null}
      {activeSection === "profile" ? <ProfilePanel user={user} form={profileForm} onChange={updateField} onSave={saveProfile} saving={saving} message={message} /> : null}
      {activeSection === "addresses" ? <AddressesPanel addresses={[]} onAdd={() => setMessage("Address management will appear here in a future update.")} onEdit={() => setMessage("Address management will appear here in a future update.")} onDelete={() => setMessage("Address management will appear here in a future update.")} /> : null}
      {activeSection === "orders" ? (
        <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
          <h3 style={{ margin: "0 0 14px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Orders</h3>
          {sortedOrders.length === 0 ? <div style={{ color: "#666666" }}>No orders yet. Start shopping to see your history.</div> : <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>{sortedOrders.map((order) => <div key={order.id} style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "12px", display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}><div><div style={{ fontWeight: 700, color: "#111111" }}>{order.orderCode || order.id}</div><div style={{ fontSize: "13px", color: "#666666", marginTop: "4px" }}>{order.status || order.paymentStatus || "Pending"}</div></div><Link href={`/orders/${order.id}`} style={{ color: "#111111", textDecoration: "none", fontWeight: 700 }}>View details</Link></div>)}</div>}
        </section>
      ) : null}
      {activeSection === "wishlist" ? (
        <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
          <h3 style={{ margin: "0 0 14px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Wishlist</h3>
          <div style={{ color: "#666666" }}>Your saved favorites will appear here from the existing wishlist experience.</div>
        </section>
      ) : null}
      {activeSection === "custom-printing" ? <CustomPrintingRequestsPanel requests={customRequests} /> : null}
      {activeSection === "settings" ? <SettingsPanel onLogout={handleLogout} /> : null}
    </DashboardShell>
  );
}
