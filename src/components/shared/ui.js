import { useMemo } from "react";
import colors from "@/theme/colors";
import spacing from "@/theme/spacing";
import typography from "@/theme/typography";
import radius from "@/theme/radius";
import shadows from "@/theme/shadows";

export function Button({ children, variant = "default", size = "md", style = {}, ...props }) {
  const styles = useMemo(() => {
    const base = {
      border: `1px solid ${colors.border}`,
      borderRadius: radius.md,
      padding: size === "sm" ? `${spacing.xs} ${spacing.sm}` : `${spacing.sm} ${spacing.md}`,
      fontSize: size === "sm" ? typography.captionSize : typography.bodySize,
      fontWeight: typography.fontWeightBold,
      fontFamily: typography.fontFamily,
      cursor: "pointer",
      transition: "all 0.2s ease",
      background: variant === "primary" ? colors.primary : colors.background,
      color: variant === "primary" ? colors.primaryInverse : colors.text,
    };

    if (variant === "ghost") {
      base.border = "none";
      base.background = colors.surfaceAlt;
    }

    return { ...base, ...style };
  }, [variant, size, style]);

  return (
    <button type="button" style={styles} {...props}>
      {children}
    </button>
  );
}

export function Input({ style = {}, ...props }) {
  return (
    <input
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

export function Select({ style = {}, ...props }) {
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

export function Textarea({ style = {}, ...props }) {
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

export function Modal({ isOpen, title, onClose, children, footer, style = {}, bodyStyle = {}, headerStyle = {}, footerStyle = {} }) {
  if (!isOpen) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: colors.overlay, display: "grid", placeItems: "center", zIndex: 1000, padding: spacing.lg }}>
      <div style={{ width: "min(780px, 100%)", maxHeight: "92vh", overflowY: "auto", background: colors.background, borderRadius: radius.xl, border: `1px solid ${colors.border}`, boxShadow: shadows.modal, ...style }}>
        <div style={{ padding: `${spacing.md} ${spacing.lg}`, borderBottom: `1px solid ${colors.borderMuted}`, display: "flex", justifyContent: "space-between", alignItems: "center", ...headerStyle }}>
          <h2 style={{ margin: 0, fontFamily: typography.fontFamily }}>{title}</h2>
          <button type="button" onClick={onClose} style={{ border: "none", background: "transparent", cursor: "pointer" }}>✕</button>
        </div>
        <div style={{ padding: spacing.lg, ...bodyStyle }}>{children}</div>
        {footer && <div style={{ padding: `${spacing.md} ${spacing.lg}`, borderTop: `1px solid ${colors.borderMuted}`, ...footerStyle }}>{footer}</div>}
      </div>
    </div>
  );
}

export function Loader({ message = "Loading...", style = {}, spinnerStyle = {} }) {
  return (
    <div style={{ minHeight: "260px", display: "grid", placeItems: "center", textAlign: "center", color: colors.textSecondary, ...style }}>
      <div>
        <div style={{ width: "40px", height: "40px", border: `3px solid ${colors.borderSoft}`, borderTop: `3px solid ${colors.primary}`, borderRadius: radius.round, animation: "admin-spin 0.8s linear infinite", margin: `0 auto ${spacing.sm}`, ...spinnerStyle }} />
        <p style={{ margin: 0 }}>{message}</p>
        <style>{`@keyframes admin-spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}

export function Skeleton({ style = {}, height = "14px", width = "80%" }) {
  return <div style={{ height, width, background: colors.surfaceAlt, borderRadius: radius.sm, ...style }} />;
}

export function EmptyState({ title, description, icon: Icon, children, style = {} }) {
  return (
    <div style={{ marginTop: spacing.xl, padding: "50px 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", ...style }}>
      {Icon && <div style={{ display: "flex", alignItems: "center", justifyContent: "center", color: colors.text, marginBottom: spacing.md }}><Icon size={48} /></div>}
      {title && <h2 style={{ fontSize: typography.h2Size, fontWeight: typography.fontWeightSemibold, margin: `0 0 ${spacing.sm} 0`, color: colors.text, fontFamily: typography.fontFamily }}>{title}</h2>}
      {description && <p style={{ margin: 0, color: colors.textMuted, fontSize: typography.bodySize, lineHeight: 1.8, fontFamily: typography.fontFamily, textAlign: "center" }}>{description}</p>}
      {children}
    </div>
  );
}

export function Badge({ label, active = false, style = {} }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: radius.pill, padding: `${spacing.xs} ${spacing.sm}`, fontSize: typography.captionSize, fontWeight: typography.fontWeightBold, letterSpacing: "0.04em", textTransform: "uppercase", border: `1px solid ${colors.border}`, background: active ? colors.primary : colors.background, color: active ? colors.primaryInverse : colors.text, ...style }}>{label}</span>
  );
}

export function Card({ children, style = {}, ...props }) {
  return (
    <div style={{ background: colors.background, border: `1px solid ${colors.border}`, borderRadius: radius.lg, padding: spacing.lg, boxShadow: shadows.card, ...style }} {...props}>
      {children}
    </div>
  );
}

export function Pagination({ currentPage, totalPages, onPageChange, label = "Page", style = {} }) {
  if (totalPages <= 1) return null;
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", gap: spacing.xs, marginTop: spacing.lg, ...style }}>
      <button type="button" onClick={() => onPageChange(Math.max(1, currentPage - 1))} disabled={currentPage <= 1} style={{ border: `1px solid ${colors.border}`, background: currentPage <= 1 ? colors.surfaceAlt : colors.background, color: currentPage <= 1 ? colors.textSecondary : colors.text, borderRadius: radius.pill, padding: `${spacing.xs} ${spacing.sm}`, cursor: currentPage <= 1 ? "not-allowed" : "pointer" }}>
        Prev
      </button>
      <span style={{ alignSelf: "center", color: colors.text, fontWeight: typography.fontWeightSemibold }}>{label} {currentPage} / {totalPages}</span>
      <button type="button" onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))} disabled={currentPage >= totalPages} style={{ border: `1px solid ${colors.border}`, background: currentPage >= totalPages ? colors.surfaceAlt : colors.background, color: currentPage >= totalPages ? colors.textSecondary : colors.text, borderRadius: radius.pill, padding: `${spacing.xs} ${spacing.sm}`, cursor: currentPage >= totalPages ? "not-allowed" : "pointer" }}>
        Next
      </button>
    </div>
  );
}

export function ConfirmDialog({ isOpen, title = "Delete item", message = "Are you sure you want to delete this item?", confirmLabel = "Delete", cancelLabel = "Cancel", onConfirm, onCancel }) {
  if (!isOpen) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: colors.overlay, display: "grid", placeItems: "center", zIndex: 1100, padding: spacing.lg }}>
      <div style={{ width: "min(420px, 100%)", background: colors.background, borderRadius: radius.lg, border: `1px solid ${colors.border}`, padding: spacing.lg }}>
        <h2 style={{ margin: `0 0 ${spacing.xs}`, fontSize: "20px", fontFamily: typography.fontFamily }}>{title}</h2>
        <p style={{ margin: `0 0 ${spacing.lg}`, color: colors.textSecondary, fontFamily: typography.fontFamily }}>{message}</p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: spacing.sm }}>
          <button type="button" onClick={onCancel} style={{ height: "40px", padding: `0 ${spacing.md}`, border: `1px solid ${colors.border}`, background: colors.background }}>
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} style={{ height: "40px", padding: `0 ${spacing.md}`, border: "none", background: colors.primary, color: colors.primaryInverse }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Toast({ open = false, message = "", style = {} }) {
  if (!open || !message) return null;
  return <div style={{ position: "fixed", bottom: spacing.lg, right: spacing.lg, background: colors.primary, color: colors.primaryInverse, padding: `${spacing.sm} ${spacing.md}`, borderRadius: radius.md, boxShadow: shadows.modal, zIndex: 1200, ...style }}>{message}</div>;
}

const sharedUi = {
  Button,
  Input,
  Select,
  Textarea,
  Modal,
  Loader,
  Skeleton,
  EmptyState,
  Badge,
  Card,
  Pagination,
  ConfirmDialog,
  Toast,
};

export default sharedUi;
