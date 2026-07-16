import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";

export default function Toast({ open = false, message = "", style = {} }) {
  if (!open || !message) return null;

  return (
    <div style={{ position: "fixed", bottom: spacing.lg, right: spacing.lg, background: colors.primary, color: colors.primaryInverse, padding: `${spacing.sm} ${spacing.md}`, borderRadius: radius.md, boxShadow: shadows.modal, zIndex: 1200, ...style }}>
      {message}
    </div>
  );
}
