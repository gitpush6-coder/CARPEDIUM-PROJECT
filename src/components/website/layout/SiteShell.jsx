"use client";

import { useViewportFlags } from "@/lib/useViewportFlags";

export default function SiteShell({ children, nav = false }) {
  const { isMax1024, isMax768, isMax480 } = useViewportFlags();

  const width = isMax480
    ? "calc(100% - 24px)"
    : isMax768
      ? "calc(100% - 32px)"
      : isMax1024
        ? "calc(100% - 48px)"
        : nav
          ? "calc(100% - 180px)"
          : "calc(100% - 150px)";

  return (
    <div
      style={{
        width,
        maxWidth: "1720px",
      }}
    >
      {children}
    </div>
  );
}
