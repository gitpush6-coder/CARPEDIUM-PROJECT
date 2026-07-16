import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import radius from "@/theme/radius";

export default function DeleteDialog({
  isOpen,
  title = "Delete item",
  message = "Are you sure you want to delete this item?",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div style={{ position: "fixed", inset: 0, background: colors.overlay, display: "grid", placeItems: "center", zIndex: 1100, padding: spacing.lg }}>
      <div style={{ width: "min(420px, 100%)", background: colors.background, borderRadius: radius.lg, border: `1px solid ${colors.border}`, padding: spacing.lg }}>
        <h2 style={{ margin: `0 0 ${spacing.xs}`, fontSize: "20px" }}>{title}</h2>
        <p style={{ margin: `0 0 ${spacing.lg}`, color: colors.textSecondary }}>{message}</p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: spacing.sm }}>
          <button type="button" onClick={onCancel} style={{ height: "40px", padding: `0 ${spacing.md}`, border: `1px solid ${colors.border}`, background: colors.background }}>
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} style={{ height: "40px", padding: `0 ${spacing.md}`, border: "none", background: colors.primary, color: colors.primaryInverse }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
