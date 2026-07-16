import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

export default function AdminPage({
  title,
  description,
  actions,
  children,
  pageStyle = {},
  headerStyle = {},
  titleStyle = {},
  descriptionStyle = {},
  bodyStyle = {},
  contentStyle = {},
}) {
  return (
    <main
      style={{
        minHeight: "100vh",
        padding: spacing.xl,
        background: colors.background,
        color: colors.border,
        fontFamily: typography.fontFamily,
        ...pageStyle,
      }}
    >
      {(title || description) && (
        <div style={{ marginBottom: spacing.lg, ...headerStyle }}>
          {title && (
            <h1
              style={{
                fontSize: typography.h1Size,
                fontWeight: typography.fontWeightSemibold,
                letterSpacing: "-1px",
                margin: `0 0 ${spacing.xs} 0`,
                lineHeight: "1.2",
                color: colors.text,
                fontFamily: typography.fontFamily,
                ...titleStyle,
              }}
            >
              {title}
            </h1>
          )}
          {description && (
            <p
              style={{
                color: colors.textTertiary,
                fontSize: "16px",
                margin: "0",
                fontWeight: typography.fontWeightRegular,
                lineHeight: typography.lineHeight,
                ...descriptionStyle,
              }}
            >
              {description}
            </p>
          )}
        </div>
      )}

      {actions && <div style={{ marginBottom: spacing.lg, ...contentStyle }}>{actions}</div>}

      <div style={{ ...bodyStyle }}>{children}</div>
    </main>
  );
}
