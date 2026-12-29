const SIZES = ['S', 'M', 'L', 'X', 'XL', 'XXL'];
const COLORS = ['Jet Black', 'Optical White', 'Bone', 'Charcoal', 'Natural'];

export default function ProductFilters({
  categories,
  selectedCategory,
  onCategoryChange,
  selectedSize = '',
  onSizeChange,
  selectedColor = '',
  onColorChange,
  availability = 'all',
  onAvailabilityChange,
  inStockOnly = false,
  onInStockChange,
  maxPrice,
  onMaxPriceChange,
  onReset,
}) {
  return (
    <div className="space-y-6 border border-neutral-200 bg-white p-5">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
          Category
        </h3>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            className={`text-left text-sm transition-colors ${
              selectedCategory === 'All'
                ? 'font-semibold text-black underline underline-offset-4'
                : 'text-neutral-600 hover:text-black'
            }`}
          >
            All Products
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.name)}
              className={`flex items-center justify-between text-left text-sm transition-colors ${
                selectedCategory === cat.name
                  ? 'font-semibold text-black underline underline-offset-4'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              <span>{cat.name}</span>
              {typeof cat.productCount === 'number' && (
                <span className="text-xs text-neutral-400">({cat.productCount})</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {onSizeChange && (
        <div className="border-t border-neutral-200 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
            Size
          </h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onSizeChange(selectedSize === sz ? '' : sz)}
                className={`border px-2.5 py-1 text-xs font-medium ${
                  selectedSize === sz
                    ? 'border-black bg-black text-white'
                    : 'border-neutral-300 text-neutral-700 hover:border-black'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      )}

      {onColorChange && (
        <div className="border-t border-neutral-200 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
            Color
          </h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {COLORS.map((clr) => (
              <button
                key={clr}
                type="button"
                onClick={() => onColorChange(selectedColor === clr ? '' : clr)}
                className={`border px-2.5 py-1 text-xs ${
                  selectedColor === clr
                    ? 'border-black bg-black text-white'
                    : 'border-neutral-300 text-neutral-700 hover:border-black'
                }`}
              >
                {clr}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-neutral-200 pt-5 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
          Availability &amp; Printing
        </h3>
        {onAvailabilityChange && (
          <div className="flex flex-col gap-2">
            {[
              { id: 'all', label: 'All Studio Items' },
              { id: 'customizable', label: 'Custom Print Ready' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onAvailabilityChange(opt.id)}
                className={`text-left text-sm transition-colors ${
                  availability === opt.id
                    ? 'font-semibold text-black underline underline-offset-4'
                    : 'text-neutral-600 hover:text-black'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
        {onInStockChange && (
          <label className="flex items-center gap-2 pt-1 text-xs text-neutral-700">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => onInStockChange(e.target.checked)}
              className="accent-black"
            />
            <span>In stock only</span>
          </label>
        )}
      </div>

      <div className="border-t border-neutral-200 pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
            Max Price
          </h3>
          <span className="text-xs font-medium text-neutral-700">₹{maxPrice}</span>
        </div>
        <input
          type="range"
          min={500}
          max={10000}
          step={100}
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(Number(e.target.value))}
          className="mt-3 w-full accent-black"
        />
        <div className="mt-1 flex justify-between text-[11px] text-neutral-500">
          <span>₹500</span>
          <span>₹10,000</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="w-full border border-neutral-300 py-2 text-xs font-medium uppercase tracking-[0.14em] text-black hover:border-black"
      >
        Clear All Filters
      </button>
    </div>
  );
}
