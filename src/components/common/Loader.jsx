"use client";

import { COLORS } from "@/constants/colors";

const Loader = ({ size = "medium", color = COLORS.primary, className = "", style = {} }) => {
  const sizeStyles = {
    small: { width: "16px", height: "16px" },
    medium: { width: "24px", height: "24px" },
    large: { width: "32px", height: "32px" },
  };

  const combinedStyle = {
    ...sizeStyles[size],
    ...style,
  };

  return (
    <svg
      className={className}
      style={combinedStyle}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke={color}
        strokeWidth="4"
        strokeOpacity="0.3"
      />
      <path
        d="M12 2C6.48 2 2 6.48 2 12"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        style={{ animation: "spin 1s linear infinite" }}
      />
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </svg>
  );
};

export default Loader;
