import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";

export default function Select({ style = {}, ...props }) {
  return (
    <select
      style={{
        width: "100%",
        height: "46px",
        background: colors.background,
        border: `1px solid ${colors.border}`,
        borderRadius: radius.md,
        padding: `0 ${spacing.sm}`,
        color: colors.text,
        outline: "none",
        fontSize: typography.bodySize,
        fontFamily: typography.fontFamily,
        boxShadow: shadows.input,
        ...style,
      }}
      {...props}
    />
  );
}
