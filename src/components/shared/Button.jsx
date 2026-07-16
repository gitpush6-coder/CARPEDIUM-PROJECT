import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";
import radius from "@/theme/radius";

export default function Button({
  children,
  variant = "default",
  size = "md",
  style = {},
  ...props
}) {
  const isPrimary = variant === "primary";
  const isGhost = variant === "ghost";

  const padding = size === "sm"
    ? `${spacing.xs} ${spacing.sm}`
    : `${spacing.sm} ${spacing.md}`;

  return (
    <button
      type="button"
      style={{
        border: isGhost ? "none" : `1px solid ${colors.border}`,
        borderRadius: radius.md,
        padding,
        fontSize: size === "sm" ? typography.captionSize : typography.bodySize,
        fontWeight: typography.fontWeightBold,
        fontFamily: typography.fontFamily,
        cursor: "pointer",
        transition: "all 0.2s ease",
        background: isPrimary ? colors.primary : isGhost ? colors.surfaceAlt : colors.background,
        color: isPrimary ? colors.primaryInverse : colors.text,
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
}
