
export const metadata = {
  title: "Size Guide",
  description: "CARPE DIEM T-shirt size guide. Find your perfect fit with our detailed size chart for chest, waist, and length measurements.",
  alternates: {
    canonical: "/size-guide",
  },
};

const rows = [
  ["S", "36-38", "28-30", "24.5"],
  ["M", "38-40", "30-32", "25.5"],
  ["L", "40-42", "32-34", "26.5"],
  ["XL", "42-44", "34-36", "27.5"],
  ["XXL", "44-46", "36-38", "28.5"],
];

export default function SizeGuidePage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#ffffff", color: "#111111" }}>
      <main style={{ flex: 1, width: "min(920px, calc(100% - 32px))", margin: "0 auto", padding: "56px 0 80px", fontFamily: "Times New Roman, serif" }}>
        <h1 style={{ fontSize: "34px", fontWeight: 400, marginBottom: "12px" }}>Size Guide</h1>
        <p style={{ color: "#666666", marginBottom: "28px" }}>
          Measurements are in inches. Choose the larger size if you are between two sizes.
        </p>
        <div style={{ overflowX: "auto", border: "1px solid #dddddd" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "560px" }}>
            <thead style={{ background: "#f5f5f5" }}>
              <tr>
                {["Size", "Chest", "Waist", "Length"].map((heading) => (
                  <th key={heading} style={{ padding: "16px", textAlign: "left" }}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]} style={{ borderTop: "1px solid #eeeeee" }}>
                  {row.map((cell) => (
                    <td key={cell} style={{ padding: "16px" }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}