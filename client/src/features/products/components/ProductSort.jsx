export default function ProductSort({ value, onChange }) {
  return (
    <div className="flex items-center gap-2.5">
      <label
        htmlFor="product-sort"
        className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-600"
      >
        Sort
      </label>
      <select
        id="product-sort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border border-neutral-300 bg-white px-3 py-2 text-xs font-medium uppercase tracking-wider text-black outline-none focus:border-black"
      >
        <option value="featured">Featured</option>
        <option value="newest">Newest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="name-asc">Name: A to Z</option>
      </select>
    </div>
  );
}
