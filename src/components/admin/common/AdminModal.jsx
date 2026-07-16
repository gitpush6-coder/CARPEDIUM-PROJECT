import { HiOutlineXMark } from "react-icons/hi2";
import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";

export default function AdminModal({
  isOpen,
  title,
  onClose,
  children,
  footer,
  width = "min(780px, 100%)",
  style = {},
  bodyStyle = {},
  headerStyle = {},
  footerStyle = {},
}) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: colors.overlay,
        display: "grid",
        placeItems: "center",
        zIndex: 1000,
        padding: spacing.lg,
      }}
    >
      <div
        style={{
          width,
          maxHeight: "92vh",
          overflowY: "auto",
          background: colors.background,
          borderRadius: radius.lg,
          border: `1px solid ${colors.border}`,
          boxShadow: shadows.modal,
          ...style,
        }}
      >
        <div
          style={{
            padding: `${spacing.md} ${spacing.lg}`,
            borderBottom: `1px solid ${colors.borderMuted}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            ...headerStyle,
          }}
        >
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button type="button" onClick={onClose} style={{ border: "none", background: "transparent" }}>
            <HiOutlineXMark size={22} />
          </button>
        </div>
        <div style={{ padding: spacing.lg, ...bodyStyle }}>{children}</div>
        {footer && <div style={{ padding: `${spacing.md} ${spacing.lg}`, borderTop: `1px solid ${colors.borderMuted}`, ...footerStyle }}>{footer}</div>}
      </div>
    </div>
  );
}
