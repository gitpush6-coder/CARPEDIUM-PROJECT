export default function Loading() {
  return (
    <main style={{ minHeight: "60vh", display: "grid", placeItems: "center", fontFamily: "Times New Roman, serif" }}>
      <div style={{ width: "min(420px, calc(100% - 48px))", display: "grid", gap: "14px" }}>
        <div style={{ height: "22px", background: "#eeeeee", borderRadius: "6px" }} />
        <div style={{ height: "120px", background: "#f4f4f4", borderRadius: "8px" }} />
        <div style={{ height: "18px", background: "#eeeeee", borderRadius: "6px", width: "80%" }} />
      </div>
    </main>
  );
}
