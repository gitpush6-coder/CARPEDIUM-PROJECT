import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";
import radius from "@/theme/radius";

export default function Badge({ label, active = false, style = {} }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius.pill,
        padding: `${spacing.xs} ${spacing.sm}`,
        fontSize: typography.captionSize,
        fontWeight: typography.fontWeightBold,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        border: `1px solid ${colors.border}`,
        background: active ? colors.primary : colors.background,
        color: active ? colors.primaryInverse : colors.text,
        ...style,
      }}
    >
      {label}
    </span>
  );
}
