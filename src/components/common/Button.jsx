"use client";

import { forwardRef } from "react";
import { COLORS } from "@/constants/colors";

const Button = forwardRef(
  (
    {
      children,
      variant = "primary",
      size = "medium",
      disabled = false,
      loading = false,
      fullWidth = false,
      onClick,
      type = "button",
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const baseStyles = {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      padding: "12px 24px",
      borderRadius: "8px",
      border: "none",
      cursor: disabled || loading ? "not-allowed" : "pointer",
      fontSize: "14px",
      fontWeight: "500",
      fontFamily: "Inter, Arial, sans-serif",
      transition: "all 0.2s ease",
      opacity: disabled || loading ? 0.6 : 1,
      width: fullWidth ? "100%" : "auto",
      ...style,
    };

    const variantStyles = {
      primary: {
        backgroundColor: COLORS.primary,
        color: COLORS.secondary,
        border: `1px solid ${COLORS.primary}`,
      },
      secondary: {
        backgroundColor: COLORS.secondary,
        color: COLORS.primary,
        border: `1px solid ${COLORS.border}`,
      },
      outline: {
        backgroundColor: "transparent",
        color: COLORS.primary,
        border: `1px solid ${COLORS.primary}`,
      },
      ghost: {
        backgroundColor: "transparent",
        color: COLORS.primary,
        border: "none",
      },
    };

    const sizeStyles = {
      small: {
        padding: "8px 16px",
        fontSize: "12px",
      },
      medium: {
        padding: "12px 24px",
        fontSize: "14px",
      },
      large: {
        padding: "16px 32px",
        fontSize: "16px",
      },
    };

    const combinedStyles = {
      ...baseStyles,
      ...variantStyles[variant],
      ...sizeStyles[size],
    };

    const handleClick = (e) => {
      if (!disabled && !loading && onClick) {
        onClick(e);
      }
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        onClick={handleClick}
        className={className}
        style={combinedStyles}
        {...props}
      >
        {loading && (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ animation: "spin 1s linear infinite" }}
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              strokeOpacity="0.3"
            />
            <path
              d="M12 2C6.48 2 2 6.48 2 12"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
