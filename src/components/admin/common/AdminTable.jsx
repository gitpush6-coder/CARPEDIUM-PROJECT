export default function AdminTable({
  headers = [],
  children,
  containerStyle = {},
  tableStyle = {},
  theadStyle = {},
  thStyle = {},
  minWidth = "980px",
}) {
  return (
    <div
      style={{
        overflowX: "auto",
        marginTop: "24px",
        border: "1px solid #dddddd",
        borderRadius: "12px",
        ...containerStyle,
      }}
    >
      <table
        style={{
          width: "100%",
          minWidth,
          borderCollapse: "collapse",
          ...tableStyle,
        }}
      >
        {headers.length > 0 && (
          <thead style={{ background: "#f5f5f5", ...theadStyle }}>
            <tr>
              {headers.map((heading) => (
                <th key={heading} style={{ padding: "14px", textAlign: "left", ...thStyle }}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
