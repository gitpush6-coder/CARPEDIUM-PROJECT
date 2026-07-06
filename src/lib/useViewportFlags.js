"use client";

import { useEffect, useState } from "react";

export function useViewportFlags() {
  const [width, setWidth] = useState(null);

  useEffect(() => {
    const updateWidth = () => setWidth(window.innerWidth);

    updateWidth();
    window.addEventListener("resize", updateWidth);

    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  return {
    isMax1024: width !== null && width <= 1024,
    isMax900: width !== null && width <= 900,
    isMax768: width !== null && width <= 768,
    isMax480: width !== null && width <= 480,
  };
}
