import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";

export default function AdminPage({ title, description, actions, children }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        padding: spacing.xl,
        background: colors.background,
        color: colors.text,
        fontFamily: typography.fontFamily,
      }}
    >
      {(title || description || actions) && (
        <div style={{ marginBottom: "24px", color: "#333333", fontFamily: "Times New Roman, serif" }}>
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
              }}
            >
              {description}
            </p>
          )}
          {actions && <div style={{ marginTop: "24px" }}>{actions}</div>}
        </div>
      )}

      <div
        style={{
          background: "#ffffff",
          border: "1px solid #000000",
          borderRadius: "16px",
          padding: "24px",
          boxSizing: "border-box",
        }}
      >
        {children}
      </div>
    </main>
  );
}
