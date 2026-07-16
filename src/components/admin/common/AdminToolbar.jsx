export default function AdminToolbar({ children, style = {}, gap = "24px", alignItems = "center", justifyContent = "space-between" }) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems,
        justifyContent,
        gap,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
