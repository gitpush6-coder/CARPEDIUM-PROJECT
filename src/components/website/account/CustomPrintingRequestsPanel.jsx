"use client";

export default function CustomPrintingRequestsPanel({ requests = [] }) {
  return (
    <section style={{ border: "1px solid #d8d8ce", borderRadius: "4px", background: "#ffffff", padding: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.03)" }}>
      <h3 style={{ margin: "0 0 14px", fontFamily: "Times New Roman, serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>Custom Printing Requests</h3>
      {requests.length === 0 ? (
        <div style={{ color: "#666666" }}>No requests yet. Submit a request to start a custom apparel project.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {requests.map((request) => (
            <div key={request.id || request.createdAt} style={{ border: "1px solid #e5e5dc", borderRadius: "4px", padding: "12px", display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
              <div>
                <div style={{ fontWeight: 700, color: "#111111" }}>{request.id || "Request"}</div>
                <div style={{ fontSize: "13px", color: "#666666", marginTop: "3px" }}>{request.product || request.serviceName || "Custom apparel"}</div>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ borderRadius: "999px", background: "#f2f2ea", color: "#111111", padding: "6px 10px", fontSize: "12px", fontWeight: 700 }}>{request.status || "New"}</span>
                <span style={{ color: "#666666", fontSize: "13px" }}>{request.createdAt ? new Date(request.createdAt).toLocaleDateString("en-IN") : "Pending"}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
