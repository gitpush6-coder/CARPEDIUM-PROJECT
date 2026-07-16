"use client";

import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [status, setStatus] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setStatus("");
    try {
      await addDoc(collection(db, "contactMessages"), {
        ...form,
        status: "new",
        createdAt: serverTimestamp(),
      });
      setForm({ name: "", email: "", phone: "", message: "" });
      setStatus("Message sent. We will get back to you shortly.");
    } catch (error) {
      setStatus(error.message || "Unable to send message.");
    }
  };

  const inputStyle = { width: "100%", minHeight: "42px", border: "1px solid #cccccc", borderRadius: "8px", padding: "10px 12px" };

  return (
    <main style={{ width: "min(920px, calc(100% - 32px))", margin: "0 auto", padding: "56px 0 84px", fontFamily: "Times New Roman, serif" }}>
      <h1 style={{ fontSize: "40px", marginBottom: "12px" }}>Contact Us</h1>
      <p style={{ color: "#666666", marginBottom: "28px" }}>Questions about products, orders, or custom printing? Send a message and the team will respond.</p>
      <form onSubmit={submit} style={{ display: "grid", gap: "14px", border: "1px solid #dddddd", borderRadius: "8px", padding: "22px" }}>
        <input placeholder="Name" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} style={inputStyle} required />
        <input type="email" placeholder="Email" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} style={inputStyle} required />
        <input placeholder="Phone" value={form.phone} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} style={inputStyle} />
        <textarea placeholder="Message" value={form.message} onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))} rows={5} style={{ ...inputStyle, height: "auto" }} required />
        <button type="submit" style={{ height: "44px", border: "none", background: "#111111", color: "#ffffff", borderRadius: "8px" }}>Send Message</button>
        {status && <p style={{ margin: 0 }}>{status}</p>}
      </form>
    </main>
  );
}
