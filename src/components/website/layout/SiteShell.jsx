"use client";

import { useViewportFlags } from "@/lib/useViewportFlags";
import spacing from "@/theme/spacing";

export default function SiteShell({ children, nav = false }) {
  const { isMax1024, isMax768, isMax480 } = useViewportFlags();

  const horizontalPadding = isMax480
    ? spacing.sm
    : isMax768
      ? spacing.md
      : isMax1024
        ? spacing.lg
        : nav
          ? "90px"
          : "75px";

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "1720px",
        margin: "0 auto",
        paddingLeft: horizontalPadding,
        paddingRight: horizontalPadding,
        boxSizing: "border-box",
      }}
    >
      {children}
    </div>
  );
}
