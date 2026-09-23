"use client";

import { HiOutlineXMark } from "react-icons/hi2";

export default function AdminFormModal({
  isOpen = true,
  title,
  children,
  submitButtonText,
  onSubmit,
  onClose,
  loading = false,
  cancelButtonText = "Cancel",
  showFooter = true,
  showCancelButton = true,
  formId,
}) {
  if (!isOpen) return null;

  const isSubmitDisabled = loading;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(17, 24, 39, 0.35)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "24px",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          width: "780px",
          maxWidth: "100%",
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "#ffffff",
          borderRadius: "20px",
          border: "1px solid #e5e7eb",
          boxShadow: "0 18px 60px rgba(0, 0, 0, 0.14)",
          color: "#000000",
          fontFamily: "Times New Roman, serif",
        }}
      >
        <div
          style={{
            padding: "10px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "16px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
            }}
          >
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              background: "transparent",
              color: "#000000",
              cursor: "pointer",
              padding: 0,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <HiOutlineXMark size={22} />
          </button>
        </div>

        <div
          style={{
            maxHeight: "92vh",
            overflowY: "auto",
            padding: "18px 24px",
          }}
        >
          {children}
        </div>

        {showFooter && (
          <div
            style={{
              padding: "10px 28px",
              borderTop: "1px solid #e5e7eb",
              display: "flex",
              justifyContent: "flex-end",
              gap: "20px",
            }}
          >
            {showCancelButton && (
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: "6px 12px",
                  textAlign: "center",
                  background: "#ffffff",
                  border: "1px solid #111111",
                  color: "#000000",
                  cursor: "pointer",
                  fontFamily: "Times New Roman, serif",
                  fontSize: "15px",
                  fontWeight: 600,
                }}
              >
                {cancelButtonText}
              </button>
            )}

            <button
              type={formId ? "submit" : "button"}
              form={formId}
              onClick={formId ? undefined : (event) => onSubmit?.(event)}
              disabled={isSubmitDisabled}
              style={{
                padding: "6px 12px",
                textAlign: "center",
                border: "none",
                background: isSubmitDisabled ? "#1f1f1f" : "#111111",
                color: "#ffffff",
                cursor: isSubmitDisabled ? "not-allowed" : "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                minWidth: "150px",
                fontFamily: "Times New Roman, serif",
                fontSize: "15px",
                fontWeight: 600,
                opacity: isSubmitDisabled ? 0.65 : 1,
                transition: "all 0.2s ease",
              }}
            >
              {loading ? "Loading..." : submitButtonText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
