"use client";

export default function FieldColumn({
  label,
  type = "text",
  name,
  id,
  value,
  placeholder,
  onChange,
  onBlur,
  onFocus,
  required,
  disabled,
  readOnly,
  autoComplete,
  accept,
  multiple,
  checked,
  min,
  max,
  step,
  style,
  inputStyle,
  labelStyle,
  as = "input",
  children,
  rows = 1,
}) {
  const isTextarea = as === "textarea" || (rows > 1 && as !== "select");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        width: "100%",
        fontFamily: "Times New Roman, serif",
        ...style,
      }}
    >
      {label ? (
        <label
          htmlFor={id || name}
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "#4b5563",
            fontFamily: "Times New Roman, serif",
            ...labelStyle,
          }}
        >
          {label}
        </label>
      ) : null}

      {isTextarea ? (
        <textarea
          id={id || name}
          name={name}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          onBlur={onBlur}
          onFocus={onFocus}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          autoComplete={autoComplete}
          rows={rows}
          style={{
            width: "100%", minHeight: 48, padding: "12px 14px", border: "1px solid #7f7f7f", borderRadius: 12, background: "#ffffff", color: "#111111", fontSize: 15, fontFamily: "Times New Roman, serif", boxSizing: "border-box", outline: "none", ...inputStyle,
          }}
        />
      ) : as === "select" ? (
        <select
          id={id || name}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          onFocus={onFocus}
          required={required}
          disabled={disabled}
          style={{
            width: "100%", minHeight: 48, padding: "12px 14px", border: "1px solid #7f7f7f", borderRadius: 12, background: "#ffffff", color: "#111111", fontSize: 15, fontFamily: "Times New Roman, serif", boxSizing: "border-box", outline: "none", ...inputStyle,
          }}
        >
          {children}
        </select>
      ) : (
      <input
        id={id || name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        autoComplete={autoComplete}
        accept={accept}
        multiple={multiple}
        checked={checked}
        min={min}
        max={max}
        step={step}
        style={{
          width: "100%",
          minHeight: 48,
          padding: "12px 14px",
          border: "1px solid #7f7f7f",
          borderRadius: 12,
          background: "#ffffff",
          color: "#111111",
          fontSize: 15,
          fontFamily: "Times New Roman, serif",
          boxSizing: "border-box",
          outline: "none",
          ...inputStyle,
        }}
      />
      )}
    </div>
  );
}
