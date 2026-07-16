"use client";

export default function ErrorPage({ error, reset }) {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "48px 20px", textAlign: "center", fontFamily: "Times New Roman, serif" }}>
      <div>
        <h1 style={{ fontSize: "36px", marginBottom: "12px" }}>Something went wrong</h1>
        <p style={{ color: "#666666", maxWidth: "520px", margin: "0 auto 24px" }}>
          {error?.message || "An unexpected error occurred while loading this page."}
        </p>
        <button type="button" onClick={reset} style={{ minHeight: "42px", padding: "0 18px", border: "none", background: "#111111", color: "#ffffff" }}>
          Try again
        </button>
      </div>
    </main>
  );
}
