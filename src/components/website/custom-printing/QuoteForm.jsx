"use client";

export default function QuoteForm({ children, onSubmit }) {
  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: "16px" }}>
      {children}
    </form>
  );
}
