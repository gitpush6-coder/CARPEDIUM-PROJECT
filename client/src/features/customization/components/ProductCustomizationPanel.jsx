import { useState } from 'react';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Type,
  Undo2,
  Redo2,
  Copy,
  Trash2,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  RotateCcw,
} from 'lucide-react';
import Button from '../../../components/ui/Button.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import { getColorMeta } from '../utils/garmentColors.js';

const FONT_FAMILIES = ['Inter, sans-serif', 'Georgia, serif', 'Courier New, monospace', 'Impact, sans-serif'];

export default function ProductCustomizationPanel({
  products,
  selectedProduct,
  onSelectProduct,
  selectedSize,
  onSelectSize,
  selectedColor,
  onSelectColor,
  placement,
  onSelectPlacement,
  printMethod,
  onSelectPrintMethod,
  notes,
  onNotesChange,
  onFileSelect,
  uploadType = 'any',
  onAddText,
  elements = [],
  activeElementId,
  onSelectElement,
  onUpdateElement,
  onDuplicateElement,
  onDeleteElement,
  onReorderElement,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetAll,
  uploadProgress = null,
  fileError,
  pricingBreakdown,
  onAddToCart,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const activeElement = elements.find((el) => el.id === activeElementId) || null;
  const uploadAccept = uploadType === 'pdf'
    ? '.pdf,application/pdf'
    : uploadType === 'image'
      ? 'image/png,image/jpeg,image/webp,image/svg+xml'
      : '.pdf,application/pdf,image/png,image/jpeg,image/webp,image/svg+xml';
  const uploadLabel = uploadType === 'pdf'
    ? 'Upload PDF'
    : uploadType === 'image'
      ? 'Upload Image'
      : 'Upload Logo / Artwork (PDF, PNG, JPG, WEBP, SVG)';
  const priceReady = Number.isFinite(Number(selectedProduct.price)) && Number(selectedProduct.price) > 0;
  const inStock = selectedProduct.inventory > 0;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <div className="space-y-6 border border-neutral-200 bg-white p-6">
      <div>
        <label
          htmlFor="custom-product-select"
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-black"
        >
          1. Select Product Blank
        </label>
        <select
          id="custom-product-select"
          value={selectedProduct.slug}
          onChange={(e) => onSelectProduct(e.target.value)}
          className="mt-2 w-full border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-black outline-none focus:border-black"
        >
          {products.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.title} — {formatCurrency(item.price)}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-neutral-500">{selectedProduct.printSpecs}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black">2. Size</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {selectedProduct.sizes.length ? selectedProduct.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onSelectSize(size)}
                className={`border px-3 py-1.5 text-xs font-medium uppercase ${
                  selectedSize === size
                    ? 'border-black bg-black text-white'
                    : 'border-neutral-300 bg-white text-black hover:border-black'
                }`}
              >
                {size}
              </button>
            )) : <span className="text-xs text-neutral-500">Not applicable</span>}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black">3. Color</p>
            {selectedColor ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-600">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full border border-neutral-300 transition-colors duration-200"
                  style={{ backgroundColor: getColorMeta(selectedColor).hex }}
                />
                {selectedColor}
              </span>
            ) : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {selectedProduct.colors.length ? selectedProduct.colors.map((color) => {
              const colorMeta = getColorMeta(color);
              const isSelected = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectColor(color)}
                  className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                    isSelected
                      ? 'border-black bg-black text-white shadow-sm'
                      : 'border-neutral-300 bg-white text-black hover:border-black'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full border transition-transform duration-200 ${
                      isSelected ? 'scale-105 border-white/60' : 'border-neutral-300'
                    }`}
                    style={{ backgroundColor: colorMeta.hex }}
                  />
                  {color}
                </button>
              );
            }) : <span className="text-xs text-neutral-500">Not applicable</span>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
            4. Print Placement
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {selectedProduct.printPlacements.map((zone) => (
              <button
                key={zone}
                type="button"
                onClick={() => onSelectPlacement(zone)}
                className={`border px-2.5 py-1.5 text-xs font-medium ${
                  placement === zone
                    ? 'border-black bg-black text-white'
                    : 'border-neutral-300 bg-white text-black hover:border-black'
                }`}
              >
                {zone}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
            5. Print Method
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {selectedProduct.printMethods.map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => onSelectPrintMethod(method)}
                className={`border px-2.5 py-1.5 text-xs font-medium ${
                  printMethod === method
                    ? 'border-black bg-black text-white'
                    : 'border-neutral-300 bg-white text-black hover:border-black'
                }`}
              >
                {method}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3 border-t border-neutral-200 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
            6. Design Elements (Artwork &amp; Text)
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              title="Undo"
              className="border border-neutral-300 p-1.5 text-black hover:border-black disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              title="Redo"
              className="border border-neutral-300 p-1.5 text-black hover:border-black disabled:opacity-40"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onAddText}
              className="inline-flex items-center gap-1 border border-black bg-white px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-black hover:bg-black hover:text-white"
            >
              <Type className="h-3.5 w-3.5" />
              <span>Add Text</span>
            </button>
            {elements.length > 0 && (
              <button
                type="button"
                onClick={onResetAll}
                title="Clear all elements"
                className="border border-neutral-300 p-1.5 text-neutral-600 hover:border-black hover:text-black"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center border border-dashed px-4 py-5 text-center transition-all duration-200 ${
            isDragging
              ? 'scale-[1.01] border-black bg-neutral-100'
              : 'border-neutral-400 bg-neutral-50 hover:border-black'
          }`}
        >
          <Upload className="h-5 w-5 text-black" />
          <span className="mt-2 text-xs font-medium uppercase tracking-[0.12em] text-black">
            {uploadLabel}
          </span>
          <span className="mt-1 flex items-center gap-3 text-[11px] text-neutral-500">
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" /> Original PDF (Max 20 MB)
            </span>
            <span className="inline-flex items-center gap-1">
              <ImageIcon className="h-3.5 w-3.5" /> Auto-fits print area
            </span>
          </span>
          <input
            type="file"
            accept={uploadAccept}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {uploadProgress !== null && (
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-medium uppercase tracking-wider text-neutral-700">
              <span>Uploading Original File...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden bg-neutral-200">
              <div
                style={{ width: `${uploadProgress}%` }}
                className="h-full bg-black transition-all duration-200"
              />
            </div>
          </div>
        )}

        {fileError && <p className="text-xs text-red-600">{fileError}</p>}
      </div>

      {activeElement && (
        <div className="space-y-3 border border-neutral-200 bg-neutral-50 p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-2">
            <span className="font-semibold uppercase tracking-wider text-black">
              Active Layer Controls
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onUpdateElement(activeElement.id, { locked: !activeElement.locked })}
                title={activeElement.locked ? 'Unlock' : 'Lock'}
                className="border border-neutral-300 bg-white p-1.5 hover:border-black"
              >
                {activeElement.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => onReorderElement(activeElement.id, 'up')}
                title="Bring Forward"
                className="border border-neutral-300 bg-white p-1.5 hover:border-black"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onReorderElement(activeElement.id, 'down')}
                title="Send Backward"
                className="border border-neutral-300 bg-white p-1.5 hover:border-black"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDuplicateElement(activeElement.id)}
                title="Duplicate Layer"
                className="border border-neutral-300 bg-white p-1.5 hover:border-black"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteElement(activeElement.id)}
                title="Delete Layer"
                className="border border-neutral-300 bg-white p-1.5 text-red-600 hover:border-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {activeElement.type === 'text' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={activeElement.text}
                onChange={(e) => onUpdateElement(activeElement.id, { text: e.target.value })}
                placeholder="Enter custom text"
                className="border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-black sm:col-span-2"
              />
              <select
                value={activeElement.fontFamily}
                onChange={(e) => onUpdateElement(activeElement.id, { fontFamily: e.target.value })}
                className="border border-neutral-300 bg-white px-2.5 py-1.5 text-xs"
              >
                {FONT_FAMILIES.map((f) => (
                  <option key={f} value={f}>
                    {f.split(',')[0]}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={activeElement.color}
                  onChange={(e) => onUpdateElement(activeElement.id, { color: e.target.value })}
                  className="h-7 w-9 border border-neutral-300 bg-white p-0.5"
                />
                <button
                  type="button"
                  onClick={() => onUpdateElement(activeElement.id, { bold: !activeElement.bold })}
                  className={`border px-2.5 py-1 font-bold ${
                    activeElement.bold ? 'border-black bg-black text-white' : 'border-neutral-300 bg-white'
                  }`}
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateElement(activeElement.id, { italic: !activeElement.italic })}
                  className={`border px-2.5 py-1 italic ${
                    activeElement.italic ? 'border-black bg-black text-white' : 'border-neutral-300 bg-white'
                  }`}
                >
                  I
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="flex items-center gap-2">
              <span className="w-12 text-neutral-600">Scale</span>
              <input
                type="range"
                min={0.4}
                max={1.8}
                step={0.05}
                value={activeElement.scale}
                onChange={(e) =>
                  onUpdateElement(activeElement.id, { scale: Number(e.target.value) })
                }
                className="flex-1 accent-black"
              />
              <span className="w-10 text-right">{activeElement.scale.toFixed(2)}x</span>
            </label>
            <label className="flex items-center gap-2">
              <span className="w-12 text-neutral-600">Rotate</span>
              <input
                type="range"
                min={-180}
                max={180}
                step={5}
                value={activeElement.rotation}
                onChange={(e) =>
                  onUpdateElement(activeElement.id, { rotation: Number(e.target.value) })
                }
                className="flex-1 accent-black"
              />
              <span className="w-10 text-right">{activeElement.rotation}°</span>
            </label>
          </div>
        </div>
      )}

      {elements.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
            Layers ({elements.length})
          </p>
          <div className="max-h-32 space-y-1 overflow-y-auto">
            {elements.map((el) => (
              <button
                key={el.id}
                type="button"
                onClick={() => onSelectElement(el.id)}
                className={`flex w-full items-center justify-between border px-3 py-1.5 text-left text-xs ${
                  el.id === activeElementId
                    ? 'border-black bg-neutral-100 font-medium'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <span className="truncate">
                  {el.type === 'text' ? `Text: "${el.text}"` : el.name}
                </span>
                <span className="ml-2 text-[10px] uppercase text-neutral-500">
                  {el.locked ? 'Locked' : el.type}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label
          htmlFor="custom-notes"
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-black"
        >
          7. Print Instructions (Optional)
        </label>
        <textarea
          id="custom-notes"
          rows={2}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Specify exact print width, alignment, or Pantone notes..."
          className="mt-2 w-full border border-neutral-300 px-3.5 py-2 text-sm text-black placeholder:text-neutral-400 outline-none focus:border-black"
        />
      </div>

      <div className="space-y-3 border-t border-neutral-200 pt-4">
        {pricingBreakdown && (
          <div className="space-y-1 text-xs text-neutral-600">
            <div className="flex justify-between">
              <span>Base Blank Price</span>
              <span>{formatCurrency(pricingBreakdown.basePrice)}</span>
            </div>
            {pricingBreakdown.printMethodCharge > 0 && (
              <div className="flex justify-between">
                <span>Print Method ({printMethod})</span>
                <span>+{formatCurrency(pricingBreakdown.printMethodCharge)}</span>
              </div>
            )}
            {pricingBreakdown.placementCharge > 0 && (
              <div className="flex justify-between">
                <span>Placement ({placement})</span>
                <span>+{formatCurrency(pricingBreakdown.placementCharge)}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">
              Estimated Unit Price
            </p>
            <p className="text-lg font-semibold text-black">
              {priceReady ? formatCurrency(pricingBreakdown?.unitPrice ?? selectedProduct.price) : 'Price unavailable'}
            </p>
          </div>
          <Button size="lg" disabled={!inStock || !priceReady} onClick={onAddToCart}>
            {!priceReady ? 'Price Unavailable' : !inStock ? 'Out of Stock' : elements.length > 0 ? 'Add Custom Item to Bag' : 'Add Blank to Bag'}
          </Button>
        </div>
      </div>
    </div>
  );
}
