"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { HiOutlineArrowUpTray, HiOutlineCheckCircle, HiOutlineDevicePhoneMobile, HiOutlineSparkles } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import { uploadFile } from "@/services/uploadService";
import { useAuth } from "@/context/AuthContext";
import { useViewportFlags } from "@/lib/useViewportFlags";
import StepPanel from "./StepPanel";
import OptionCard from "./OptionCard";
import QuoteSummaryCard from "./QuoteSummaryCard";

const SERVICES = [
  { id: "printed-tshirts", name: "Printed T-Shirts", basePrice: 399, printFee: 120, description: "High-impact graphics for modern apparel" },
  { id: "embroidery", name: "Embroidery T-Shirts", basePrice: 549, printFee: 220, description: "Elevated stitchwork on premium blanks" },
  { id: "cap-printing", name: "Cap Printing", basePrice: 299, printFee: 150, description: "Logo-ready caps for teams and events" },
  { id: "custom-clothing", name: "Custom Clothing", basePrice: 699, printFee: 260, description: "Tailor-made apparel for your brand" },
];

const PRODUCT_OPTIONS = [
  { value: "T-Shirt", description: "Classic everyday staple" },
  { value: "Oversized T-Shirt", description: "Relaxed and premium" },
  { value: "Hoodie", description: "Soft and elevated" },
  { value: "Cap", description: "Brand-ready headwear" },
  { value: "Other", description: "Custom garment request" },
];

const PRINT_LOCATIONS = [
  { value: "Front", description: "One front placement" },
  { value: "Back", description: "Back print or statement" },
  { value: "Sleeve", description: "Secondary placement" },
  { value: "Multiple Locations", description: "Front + back + sleeve" },
];

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const COLORS = ["Black", "White", "Navy", "Beige", "Forest", "Maroon"];

const inputStyle = {
  width: "100%",
  minHeight: "46px",
  border: "1px solid #d8d8ce",
  borderRadius: "4px",
  padding: "10px 12px",
  background: "#ffffff",
  color: "#111111",
  fontFamily: "Times New Roman, serif",
  fontSize: "14px",
};

const getWhatsAppUrl = (request) => {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";
  const message = [
    "Hello CARPE DIEM, I need a custom printing quote.",
    `Service: ${request.serviceName}`,
    `Product: ${request.product}`,
    `Size: ${request.size}`,
    `Color: ${request.color}`,
    `Quantity: ${request.quantity}`,
    `Estimated total: Rs. ${request.estimatedTotal}`,
    `Notes: ${request.notes || "No notes"}`,
  ].join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};

export default function CustomPrintingExperience({ initialService = "printed-tshirts" }) {
  const { user } = useAuth();
  const { isMax1024, isMax768 } = useViewportFlags();
  const [form, setForm] = useState({
    serviceId: initialService,
    product: "T-Shirt",
    printLocation: "Front",
    size: "M",
    color: "Black",
    quantity: 10,
    name: user?.displayName || "",
    email: user?.email || "",
    phone: "",
    notes: "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [lastRequest, setLastRequest] = useState(null);
  const [errors, setErrors] = useState({});

  const selectedService = SERVICES.find((service) => service.id === form.serviceId) || SERVICES[0];
  const quantity = Math.max(1, Number(form.quantity) || 1);

  const price = useMemo(() => {
    const setupFee = quantity < 25 ? 250 : 0;
    const bulkDiscount = quantity >= 50 ? 0.12 : quantity >= 25 ? 0.08 : 0;
    const subtotal = (selectedService.basePrice + selectedService.printFee) * quantity + setupFee;
    return {
      setupFee,
      subtotal,
      discount: Math.round(subtotal * bulkDiscount),
      total: Math.max(0, Math.round(subtotal - subtotal * bulkDiscount)),
    };
  }, [quantity, selectedService]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleFileChange = (event) => {
    const nextFile = event.target.files?.[0];
    setFile(nextFile || null);
    setPreview(nextFile ? URL.createObjectURL(nextFile) : "");
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!form.name?.trim()) nextErrors.name = "Please enter your name";
    if (!form.email?.trim()) nextErrors.email = "Please enter your email";
    if (!form.phone?.trim()) nextErrors.phone = "Please enter your phone number";
    if (!form.quantity || Number(form.quantity) < 1) nextErrors.quantity = "Quantity must be at least 1";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitRequest = async (event) => {
    event.preventDefault();
    if (!validateForm()) {
      setMessage("Please complete the highlighted fields before submitting.");
      return;
    }
    setSaving(true);
    setMessage("");

    try {
      let design = null;

      if (file) {
        design = await uploadFile(file, `custom-printing/${Date.now()}`, {
          assetType: "design",
          maxSize: 8 * 1024 * 1024,
          allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml", "application/pdf"],
        });
      }

      const request = {
        ...form,
        userId: user?.uid || null,
        serviceName: selectedService.name,
        quantity,
        pricing: price,
        estimatedTotal: price.total,
        design,
        status: "new",
        source: "website",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const requestRef = await addDoc(collection(db, "customPrintingRequests"), request);
      const savedRequest = { id: requestRef.id, ...request };
      setLastRequest(savedRequest);
      setMessage("Quote request submitted. Our team will contact you shortly.");
    } catch (error) {
      setMessage(error.message || "Unable to submit request.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main style={{ background: "#f6f6f1", color: "#111111", minHeight: "100vh", fontFamily: "Times New Roman, serif" }}>
      <section style={{ padding: isMax768 ? "44px 20px 28px" : "64px 20px 36px", borderBottom: "1px solid #e5e5dc" }}>
        <div style={{ width: "min(1280px, 100%)", margin: "0 auto" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", border: "1px solid #d8d8ce", borderRadius: "999px", padding: "8px 12px", background: "#ffffff", fontSize: "13px", color: "#111111", marginBottom: "14px" }}>
            <HiOutlineSparkles size={16} /> Custom Printing Studio
          </div>
          <h1 style={{ fontSize: isMax768 ? "34px" : "48px", fontWeight: 700, margin: "0 0 12px", letterSpacing: "-0.02em" }}>Bring your brand to life with premium custom apparel.</h1>
          <p style={{ maxWidth: "760px", color: "#555555", lineHeight: 1.8, fontSize: isMax768 ? "15px" : "17px", margin: "0 0 20px" }}>
            Choose a product, upload your artwork, and request a polished quote for t-shirts, oversized fits, hoodies, caps, and more.
          </p>
          <button type="button" onClick={() => document.getElementById("quote-form")?.scrollIntoView({ behavior: "smooth", block: "start" })} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "46px", padding: "0 20px", borderRadius: "4px", border: "1px solid #111111", background: "#111111", color: "#ffffff", cursor: "pointer", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
            Get a Quote
          </button>
        </div>
      </section>

      <section style={{ width: "min(1280px, calc(100% - 32px))", margin: "0 auto", padding: "34px 0 72px" }}>
        <div style={{ display: "grid", gridTemplateColumns: isMax1024 ? "1fr" : "minmax(0, 1fr) 360px", gap: "24px", alignItems: "start" }}>
          <form id="quote-form" onSubmit={submitRequest} style={{ display: "grid", gap: "16px" }}>
            <StepPanel step={1} title="Select Product" description="Choose the garment that fits your vision." compact={isMax768}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                {SERVICES.map((service) => (
                  <button key={service.id} type="button" onClick={() => updateField("serviceId", service.id)} style={{ border: form.serviceId === service.id ? "1px solid #111111" : "1px solid #d8d8ce", borderRadius: "4px", background: form.serviceId === service.id ? "#111111" : "#ffffff", color: form.serviceId === service.id ? "#ffffff" : "#111111", padding: "14px", textAlign: "left", cursor: "pointer" }}>
                    <div style={{ fontWeight: 700, marginBottom: "4px" }}>{service.name}</div>
                    <div style={{ fontSize: "12px", opacity: form.serviceId === service.id ? 0.95 : 0.8 }}>{service.description}</div>
                  </button>
                ))}
              </div>
            </StepPanel>

            <StepPanel step={2} title="Upload Design" description="Share your logo, image, or artwork for preview." compact={isMax768}>
              <div style={{ border: "1px dashed #bdbdb0", borderRadius: "4px", padding: "18px", background: "#fafaf6", display: "grid", gap: "12px", justifyItems: "center", textAlign: "center" }}>
                <HiOutlineArrowUpTray size={28} color="#111111" />
                <div style={{ fontSize: "14px", color: "#444444" }}>{file ? file.name : "PNG, JPG, WEBP, SVG, or PDF up to 8MB"}</div>
                <input type="file" accept="image/*,.pdf,.svg" onChange={handleFileChange} style={{ width: "100%" }} />
                {preview ? <Image src={preview} alt="Design preview" width={220} height={220} style={{ maxWidth: "220px", maxHeight: "220px", objectFit: "contain", border: "1px solid #e5e5dc", borderRadius: "4px" }} /> : null}
              </div>
            </StepPanel>

            <StepPanel step={3} title="Printing Options" description="Choose where the artwork should appear." compact={isMax768}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px" }}>
                {PRINT_LOCATIONS.map((location) => (
                  <OptionCard key={location.value} selected={form.printLocation === location.value} label={location.value} description={location.description} onClick={() => updateField("printLocation", location.value)} />
                ))}
              </div>
            </StepPanel>

            <StepPanel step={4} title="Product Options" description="Set your preferred size, color, and quantity." compact={isMax768}>
              <div style={{ display: "grid", gap: "16px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                  {PRODUCT_OPTIONS.map((product) => (
                    <OptionCard key={product.value} selected={form.product === product.value} label={product.value} description={product.description} onClick={() => updateField("product", product.value)} />
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: "12px" }}>
                  <label style={{ display: "grid", gap: "6px" }}>
                    <span style={{ fontSize: "13px", color: "#444444" }}>Size</span>
                    <select value={form.size} onChange={(event) => updateField("size", event.target.value)} style={inputStyle}>
                      {SIZES.map((size) => <option key={size}>{size}</option>)}
                    </select>
                  </label>
                  <label style={{ display: "grid", gap: "6px" }}>
                    <span style={{ fontSize: "13px", color: "#444444" }}>Color</span>
                    <select value={form.color} onChange={(event) => updateField("color", event.target.value)} style={inputStyle}>
                      {COLORS.map((color) => <option key={color}>{color}</option>)}
                    </select>
                  </label>
                  <label style={{ display: "grid", gap: "6px" }}>
                    <span style={{ fontSize: "13px", color: "#444444" }}>Quantity</span>
                    <input type="number" min="1" value={form.quantity} onChange={(event) => updateField("quantity", event.target.value)} style={inputStyle} />
                    {errors.quantity ? <span style={{ fontSize: "12px", color: "#b91c1c" }}>{errors.quantity}</span> : null}
                  </label>
                </div>
              </div>
            </StepPanel>

            <StepPanel step={5} title="Customer Information" description="Let us know who should receive the quote." compact={isMax768}>
              <div style={{ display: "grid", gap: "12px" }}>
                <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: "12px" }}>
                  <label style={{ display: "grid", gap: "6px" }}>
                    <span style={{ fontSize: "13px", color: "#444444" }}>Name</span>
                    <input placeholder="Name" value={form.name} onChange={(event) => updateField("name", event.target.value)} style={inputStyle} required />
                    {errors.name ? <span style={{ fontSize: "12px", color: "#b91c1c" }}>{errors.name}</span> : null}
                  </label>
                  <label style={{ display: "grid", gap: "6px" }}>
                    <span style={{ fontSize: "13px", color: "#444444" }}>Phone</span>
                    <input placeholder="Phone" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} style={inputStyle} required />
                    {errors.phone ? <span style={{ fontSize: "12px", color: "#b91c1c" }}>{errors.phone}</span> : null}
                  </label>
                  <label style={{ display: "grid", gap: "6px" }}>
                    <span style={{ fontSize: "13px", color: "#444444" }}>Email</span>
                    <input type="email" placeholder="Email" value={form.email} onChange={(event) => updateField("email", event.target.value)} style={inputStyle} required />
                    {errors.email ? <span style={{ fontSize: "12px", color: "#b91c1c" }}>{errors.email}</span> : null}
                  </label>
                </div>
                <label style={{ display: "grid", gap: "6px" }}>
                  <span style={{ fontSize: "13px", color: "#444444" }}>Notes</span>
                  <textarea placeholder="Placement, fabric, deadline, or special notes" value={form.notes} onChange={(event) => updateField("notes", event.target.value)} rows={4} style={{ ...inputStyle, minHeight: "110px", resize: "vertical" }} />
                </label>
              </div>
            </StepPanel>

            <StepPanel step={6} title="Quote Summary" description="Review options before sending your request." compact={isMax768}>
              <QuoteSummaryCard selectedService={selectedService} product={form.product} size={form.size} color={form.color} quantity={quantity} notes={form.notes} estimatedTotal={price.total} preview={preview} />
            </StepPanel>

            <StepPanel step={7} title="Actions" description="Submit the request or start a WhatsApp conversation." compact={isMax768}>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <button type="submit" disabled={saving} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "46px", padding: "0 20px", borderRadius: "4px", border: "1px solid #111111", background: "#111111", color: "#ffffff", cursor: "pointer", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
                  {saving ? "Submitting..." : "Submit Request"}
                </button>
                <a href={getWhatsAppUrl({ ...form, serviceName: selectedService.name, quantity, estimatedTotal: price.total, notes: form.notes })} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", minHeight: "46px", padding: "0 20px", borderRadius: "4px", border: "1px solid #15803d", background: "#15803d", color: "#ffffff", textDecoration: "none", fontFamily: "Times New Roman, serif", fontWeight: 700 }}>
                  <HiOutlineDevicePhoneMobile size={18} /> WhatsApp Inquiry
                </a>
              </div>
              {message ? <p style={{ marginTop: "12px", color: message.includes("Unable") || message.includes("Please") ? "#b91c1c" : "#166534", marginBottom: 0 }}>{message}</p> : null}
              {lastRequest ? <div style={{ marginTop: "12px", display: "flex", gap: "8px", color: "#166534" }}><HiOutlineCheckCircle size={18} /> <span>Request ID: {lastRequest.id}</span></div> : null}
            </StepPanel>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <QuoteSummaryCard selectedService={selectedService} product={form.product} size={form.size} color={form.color} quantity={quantity} notes={form.notes} estimatedTotal={price.total} preview={preview} />
            <div style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "20px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)" }}>
              <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em", color: "#888888", marginBottom: "8px" }}>Pricing Snapshot</div>
              <div style={{ display: "grid", gap: "8px", fontSize: "14px", color: "#444444" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}><span>Base + setup</span><span>Rs. {selectedService.basePrice + selectedService.printFee}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}><span>Setup fee</span><span>Rs. {price.setupFee}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}><span>Bulk discount</span><span>- Rs. {price.discount}</span></div>
                <div style={{ borderTop: "1px solid #e5e5dc", paddingTop: "8px", display: "flex", justifyContent: "space-between", gap: "12px", fontWeight: 700, color: "#111111" }}><span>Estimated total</span><span>Rs. {price.total.toLocaleString("en-IN")}</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export { SERVICES };
