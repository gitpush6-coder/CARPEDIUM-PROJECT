import { HiOutlineMagnifyingGlass } from "react-icons/hi2";

export default function AdminSearch({
  value,
  onChange,
  placeholder = "Search...",
  containerStyle = {},
  inputStyle = {},
  iconStyle = {},
  icon: Icon = HiOutlineMagnifyingGlass,
}) {
  return (
    <div
      style={{
        position: "relative",
        minWidth: 0,
        flex: 1,
        width: "100%",
        ...containerStyle,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: "16px",
          display: "flex",
          alignItems: "center",
          color: "#7f7f7f",
          ...iconStyle,
        }}
      >
        <Icon size={18} color="#000000" />
      </div>
      <input
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          width: "100%",
          borderRadius: "16px",
          border: "1px solid #7f7f7f",
          background: "#ffffff",
          color: "#000000",
          padding: "12px 16px 12px 44px",
          fontSize: "16px",
          outline: "none",
          minHeight: "48px",
          fontFamily: "Times New Roman, serif",
          ...inputStyle,
        }}
      />
    </div>
  );
}
