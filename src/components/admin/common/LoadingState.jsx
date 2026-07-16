import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import radius from "@/theme/radius";

export default function LoadingState({ message = "Loading...", style = {}, spinnerStyle = {} }) {
  return (
    <div
      style={{
        minHeight: "260px",
        display: "grid",
        placeItems: "center",
        textAlign: "center",
        color: colors.textSecondary,
        ...style,
      }}
    >
      <div>
        <div
          style={{
            width: "40px",
            height: "40px",
            border: `3px solid ${colors.borderSoft}`,
            borderTop: `3px solid ${colors.primary}`,
            borderRadius: radius.round,
            animation: "admin-spin 0.8s linear infinite",
            margin: `0 auto ${spacing.md}`,
            ...spinnerStyle,
          }}
        />
        <p style={{ margin: 0 }}>{message}</p>
        <style>{`@keyframes admin-spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}
