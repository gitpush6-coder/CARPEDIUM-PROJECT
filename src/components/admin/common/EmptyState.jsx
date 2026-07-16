import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

export default function EmptyState({ title, description, icon: Icon, children, style = {} }) {
  return (
    <div
      style={{
        marginTop: spacing.lg,
        padding: "50px 0",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        ...style,
      }}
    >
      {Icon && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", color: colors.text, marginBottom: spacing.md }}>
          <Icon size={48} />
        </div>
      )}
      {title && (
        <h2 style={{ fontSize: typography.h2Size, fontWeight: typography.fontWeightSemibold, margin: `0 0 ${spacing.sm} 0`, color: colors.text, fontFamily: typography.fontFamily }}>
          {title}
        </h2>
      )}
      {description && (
        <p style={{ margin: 0, color: colors.textMuted, fontSize: typography.bodySize, lineHeight: 1.8, fontFamily: typography.fontFamily, textAlign: "center" }}>
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
