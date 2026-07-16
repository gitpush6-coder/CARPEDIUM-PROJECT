"use client";

export default function ProductSelector({ products = [], value = "", onChange = () => {} }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} style={{ width: "100%", minHeight: "42px" }}>
      {products.map((product) => <option key={product} value={product}>{product}</option>)}
    </select>
  );
}
