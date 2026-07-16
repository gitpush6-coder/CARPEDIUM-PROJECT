export default function AdminFilter({ options = [], value, onChange, style = {}, buttonStyle = {}, activeStyle = {}, inactiveStyle = {} }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", ...style }}>
      {options.map((option) => {
        const isActive = value === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            style={{
              borderRadius: "999px",
              border: "1px solid #111111",
              padding: "8px 14px",
              background: isActive ? "#111111" : "#ffffff",
              color: isActive ? "#ffffff" : "#111111",
              ...buttonStyle,
              ...(isActive ? activeStyle : inactiveStyle),
            }}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
