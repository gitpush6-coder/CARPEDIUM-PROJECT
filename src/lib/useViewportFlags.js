"use client";

import { useEffect, useMemo, useState } from "react";

export function useViewportFlags() {
  const [width, setWidth] = useState(() => (typeof window !== "undefined" ? window.innerWidth : null));

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const updateWidth = () => setWidth(window.innerWidth);

    updateWidth();
    window.addEventListener("resize", updateWidth);

    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  return useMemo(
    () => ({
      isMax1024: width !== null && width <= 1024,
      isMax900: width !== null && width <= 900,
      isMax768: width !== null && width <= 768,
      isMax480: width !== null && width <= 480,
    }),
    [width]
  );
}
