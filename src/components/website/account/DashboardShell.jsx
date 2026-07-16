"use client";

import Link from "next/link";
import {
  HiOutlineHome,
  HiOutlineUserCircle,
  HiOutlineMapPin,
  HiOutlineClipboardDocumentList,
  HiOutlineHeart,
  HiOutlinePaintBrush,
  HiOutlineCog6Tooth,
  HiOutlineArrowRightOnRectangle,
} from "react-icons/hi2";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: HiOutlineHome },
  { id: "profile", label: "Profile", icon: HiOutlineUserCircle },
  { id: "addresses", label: "Addresses", icon: HiOutlineMapPin },
  { id: "orders", label: "Orders", icon: HiOutlineClipboardDocumentList },
  { id: "wishlist", label: "Wishlist", icon: HiOutlineHeart },
  { id: "custom-printing", label: "Custom Printing Requests", icon: HiOutlinePaintBrush },
  { id: "settings", label: "Settings", icon: HiOutlineCog6Tooth },
];

export default function DashboardShell({ activeSection, setActiveSection, title, description, children, onLogout, isMobile }) {
  return (
    <main style={{ minHeight: "80vh", padding: isMobile ? "24px 16px 60px" : "40px 20px 80px", background: "#f6f6f1" }}>
      <div style={{ width: "min(1280px, 100%)", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "240px minmax(0, 1fr)", gap: isMobile ? "16px" : "24px", alignItems: "start" }}>
          <aside style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "18px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
            <div style={{ fontFamily: "Times New Roman, serif", fontSize: "18px", fontWeight: 700, marginBottom: "16px", color: "#111111" }}>My Account</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {navItems.map((item) => {
                const Icon = item.icon;
                const selected = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      border: selected ? "1px solid #111111" : "1px solid #e5e5dc",
                      borderRadius: "4px",
                      background: selected ? "#111111" : "#ffffff",
                      color: selected ? "#ffffff" : "#111111",
                      padding: "10px 12px",
                      cursor: "pointer",
                      textAlign: "left",
                      fontFamily: "Times New Roman, serif",
                      fontSize: "14px",
                      fontWeight: 700,
                    }}
                  >
                    <Icon size={16} />
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #e5e5dc" }}>
              <button type="button" onClick={onLogout} style={{ width: "100%", border: "1px solid #111111", borderRadius: "4px", background: "#ffffff", color: "#111111", padding: "10px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", justifyContent: "center", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
                <HiOutlineArrowRightOnRectangle size={16} /> Logout
              </button>
            </div>
          </aside>

          <section style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: isMobile ? "20px" : "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
              <h1 style={{ margin: "0 0 8px", fontFamily: "Times New Roman, serif", fontSize: isMobile ? "24px" : "30px", fontWeight: 700, color: "#111111" }}>{title}</h1>
              <p style={{ margin: 0, color: "#666666", lineHeight: 1.7 }}>{description}</p>
            </div>
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
