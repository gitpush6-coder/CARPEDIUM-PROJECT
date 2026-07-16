import Link from "next/link";

export default function AdminBreadcrumb({ items = [], style = {} }) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", marginBottom: "16px", color: "#666666", fontSize: "14px", ...style }}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.href && !isLast ? (
              <Link href={item.href} style={{ color: "#111111", textDecoration: "none" }}>
                {item.label}
              </Link>
            ) : (
              <span style={{ color: isLast ? "#111111" : "#666666", fontWeight: isLast ? 700 : 400 }}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
