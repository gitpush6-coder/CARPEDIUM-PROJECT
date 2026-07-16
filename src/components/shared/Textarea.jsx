import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";

export default function Textarea({ style = {}, ...props }) {
  return (
    <textarea
      style={{
        width: "100%",
        background: colors.background,
        border: `1px solid ${colors.border}`,
        borderRadius: radius.md,
        padding: spacing.sm,
        color: colors.text,
        resize: "vertical",
        outline: "none",
        fontFamily: typography.fontFamily,
        fontSize: typography.bodySize,
        boxShadow: shadows.input,
        ...style,
      }}
      {...props}
    />
  );
}
