import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import radius from "@/theme/radius";
import typography from "@/theme/typography";

export default function AdminPagination({
  currentPage,
  totalPages,
  onPageChange,
  label = "Page",
  style = {},
}) {
  if (totalPages <= 1) return null;

  return (
    <div style={{ display: "flex", justifyContent: "flex-end", gap: spacing.xs, marginTop: spacing.lg, ...style }}>
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        style={{
          border: `1px solid ${colors.border}`,
          background: currentPage <= 1 ? colors.surfaceAlt : colors.background,
          color: currentPage <= 1 ? colors.textSecondary : colors.text,
          borderRadius: radius.pill,
          padding: `${spacing.xs} ${spacing.sm}`,
          cursor: currentPage <= 1 ? "not-allowed" : "pointer",
        }}
      >
        Prev
      </button>
      <span style={{ alignSelf: "center", color: colors.text, fontWeight: typography.fontWeightSemibold }}>
        {label} {currentPage} / {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage >= totalPages}
        style={{
          border: `1px solid ${colors.border}`,
          background: currentPage >= totalPages ? colors.surfaceAlt : colors.background,
          color: currentPage >= totalPages ? colors.textSecondary : colors.text,
          borderRadius: radius.pill,
          padding: `${spacing.xs} ${spacing.sm}`,
          cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
        }}
      >
        Next
      </button>
    </div>
  );
}
