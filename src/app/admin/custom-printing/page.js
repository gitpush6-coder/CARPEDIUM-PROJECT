"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { HiOutlineArrowTopRightOnSquare, HiOutlineMagnifyingGlass, HiOutlineSwatch } from "react-icons/hi2";
import { db } from "@/lib/firebase";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminToolbar from "@/components/admin/common/AdminToolbar";
import AdminSearch from "@/components/admin/common/AdminSearch";
import AdminFilter from "@/components/admin/common/AdminFilter";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import EmptyState from "@/components/admin/common/EmptyState";

const statuses = ["all", "new", "quoted", "in-progress", "completed", "cancelled"];

const inputStyle = {
  width: "100%",
  minHeight: "40px",
  border: "1px solid #7f7f7f",
  borderRadius: "10px",
  padding: "8px 12px",
  background: "#ffffff",
  color: "#111111",
  fontFamily: "Times New Roman, serif",
};

export default function CustomPrinting() {
  const [requests, setRequests] = useState([]);
  const [activeStatus, setActiveStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const requestsQuery = query(collection(db, "customPrintingRequests"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      requestsQuery,
      (snapshot) => setRequests(snapshot.docs.map((requestDoc) => ({ id: requestDoc.id, ...requestDoc.data() }))),
      (error) => console.error("Unable to load custom printing requests:", error)
    );

    return unsubscribe;
  }, []);

  const visibleRequests = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesStatus = activeStatus === "all" || request.status === activeStatus;
      const haystack = [
        request.serviceName,
        request.product,
        request.color,
        request.size,
        request.name,
        request.email,
        request.phone,
      ].filter(Boolean).join(" ").toLowerCase();

      return matchesStatus && (!term || haystack.includes(term));
    });
  }, [activeStatus, requests, searchTerm]);

  const updateStatus = async (requestId, status) => {
    await updateDoc(doc(db, "customPrintingRequests", requestId), {
      status,
      updatedAt: serverTimestamp(),
    });
  };

  return (
    <AdminPage
      title="Custom Printing Requests"
      description="Review uploaded designs, quote requests, and production status."
      bodyStyle={{ background: "#ffffff", border: "1px solid #000000", borderRadius: "16px", padding: "24px", marginTop: "32px" }}
      actions={(
        <>
          <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Custom Printing" }]} />
          <AdminToolbar style={{ gap: "16px", justifyContent: "space-between", marginTop: "8px" }}>
            <AdminSearch value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search requests..." containerStyle={{ maxWidth: "360px" }} />
            <AdminFilter options={statuses} value={activeStatus} onChange={setActiveStatus} />
          </AdminToolbar>
        </>
      )}
    >
      {visibleRequests.length === 0 ? (
        <EmptyState title="No requests found" description="Submitted custom printing quotes appear here." icon={HiOutlineSwatch} />
      ) : (
        <div style={{ marginTop: "22px", display: "grid", gap: "14px" }}>
          {visibleRequests.map((request) => (
            <article key={request.id} style={{ border: "1px solid #dddddd", borderRadius: "12px", padding: "18px", display: "grid", gridTemplateColumns: "minmax(0, 1fr) 190px", gap: "18px" }}>
              <div>
                <h2 style={{ margin: "0 0 8px", fontSize: "20px" }}>{request.serviceName || "Custom request"}</h2>
                <p style={{ margin: "0 0 10px", color: "#555555" }}>
                  {request.product} / {request.size} / {request.color} / Qty {request.quantity}
                </p>
                <p style={{ margin: "0 0 10px" }}>
                  {request.name || "Customer"} · {request.email || "No email"} · {request.phone || "No phone"}
                </p>
                {request.notes && <p style={{ color: "#555555" }}>{request.notes}</p>}
                {request.design?.url && (
                  <a href={request.design.url} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#0066cc" }}>
                    View design <HiOutlineArrowTopRightOnSquare size={16} />
                  </a>
                )}
              </div>
              <div>
                <strong>Rs. {Number(request.estimatedTotal || request.pricing?.total || 0).toLocaleString("en-IN")}</strong>
                <select value={request.status || "new"} onChange={(event) => updateStatus(request.id, event.target.value)} style={{ ...inputStyle, marginTop: "14px" }}>
                  {statuses.filter((status) => status !== "all").map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
