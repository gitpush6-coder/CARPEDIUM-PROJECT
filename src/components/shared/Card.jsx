import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";

export default function Card({ children, style = {}, ...props }) {
  return (
    <div
      style={{
        background: colors.background,
        border: `1px solid ${colors.border}`,
        borderRadius: radius.lg,
        padding: spacing.lg,
        boxShadow: shadows.card,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
