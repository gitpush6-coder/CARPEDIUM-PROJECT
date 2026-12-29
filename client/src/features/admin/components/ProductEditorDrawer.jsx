import { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  Star,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Plus,
  Loader2,
  Sparkles,
  ImagePlus,
} from 'lucide-react';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import apiClient from '../../../services/apiClient.js';

const PRESET_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const PRESET_PRINT_METHODS = ['DTF High-Def', 'Screen Transfer', 'Sublimation', 'Embroidery'];

function toSlug(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function ToggleSwitch({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] px-3.5 py-2.5 transition-colors hover:border-orange-300">
      <div>
        <p className="text-xs font-semibold text-[#1F2937]">{label}</p>
        {description && <p className="text-[11px] text-slate-500">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#F97316]' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}

function SectionHeading({ letter, title, subtitle }) {
  return (
    <div className="mb-3 flex items-center gap-2.5 border-b border-[#E5E7EB] pb-2">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-orange-50 text-[11px] font-bold text-[#F97316]">
        {letter}
      </span>
      <div>
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#1F2937]">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
      </div>
    </div>
  );
}

export default function ProductEditorDrawer({
  isOpen,
  editingProduct,
  categories,
  collections,
  brands,
  onClose,
  onSubmit,
}) {
  const fileInputRef = useRef(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [savingMode, setSavingMode] = useState('');
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    name: '',
    slug: '',
    SKU: '',
    description: '',
    images: [],
    price: '',
    compareAtPrice: '',
    category: '',
    collectionRef: '',
    brand: '',
    inventory: '10',
    sizesText: 'S, M, L, XL',
    colorsText: 'Jet Black, Optical White',
    printMethodsText: 'DTF High-Def, Screen Transfer, Sublimation',
    printSpecs: 'Print-ready PDF & 300 DPI PNG supported',
    isCustomizable: true,
    isFeatured: false,
    isActive: true,
  });

  useEffect(() => {
    if (!isOpen) return;
    setFormError('');
    setMediaError('');
    setUrlDraft('');
    setSavingMode('');

    if (editingProduct) {
      setSlugManuallyEdited(true);
      setForm({
        name: editingProduct.name || '',
        slug: editingProduct.slug || '',
        SKU: editingProduct.SKU || '',
        description: editingProduct.description || '',
        images: Array.isArray(editingProduct.images) ? [...editingProduct.images] : [],
        price: editingProduct.price != null ? String(editingProduct.price) : '',
        compareAtPrice:
          editingProduct.compareAtPrice != null ? String(editingProduct.compareAtPrice) : '',
        category: editingProduct.category?._id || editingProduct.category || '',
        collectionRef: editingProduct.collectionRef?._id || editingProduct.collectionRef || '',
        brand: editingProduct.brand?._id || editingProduct.brand || '',
        inventory: editingProduct.inventory != null ? String(editingProduct.inventory) : '0',
        sizesText:
          Array.isArray(editingProduct.sizes) && editingProduct.sizes.length
            ? editingProduct.sizes.join(', ')
            : 'S, M, L, XL',
        colorsText:
          Array.isArray(editingProduct.colors) && editingProduct.colors.length
            ? editingProduct.colors.join(', ')
            : 'Jet Black, Optical White',
        printMethodsText:
          Array.isArray(editingProduct.printMethods) && editingProduct.printMethods.length
            ? editingProduct.printMethods.join(', ')
            : 'DTF High-Def, Screen Transfer, Sublimation',
        printSpecs:
          editingProduct.printSpecs || 'Print-ready PDF & 300 DPI PNG supported',
        isCustomizable: editingProduct.isCustomizable !== false,
        isFeatured: Boolean(editingProduct.isFeatured),
        isActive: editingProduct.isActive !== false,
      });
    } else {
      setSlugManuallyEdited(false);
      setForm({
        name: '',
        slug: '',
        SKU: '',
        description: '',
        images: [],
        price: '',
        compareAtPrice: '',
        category: categories[0]?._id || '',
        collectionRef: '',
        brand: '',
        inventory: '10',
        sizesText: 'S, M, L, XL',
        colorsText: 'Jet Black, Optical White',
        printMethodsText: 'DTF High-Def, Screen Transfer, Sublimation',
        printSpecs: 'Print-ready PDF & 300 DPI PNG supported',
        isCustomizable: true,
        isFeatured: false,
        isActive: true,
      });
    }
  }, [isOpen, editingProduct, categories]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const parseCsv = (text) =>
    String(text || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const toggleCsvToken = (fieldKey, token) => {
    const list = parseCsv(form[fieldKey]);
    const exists = list.some((item) => item.toLowerCase() === token.toLowerCase());
    const next = exists
      ? list.filter((item) => item.toLowerCase() !== token.toLowerCase())
      : [...list, token];
    setForm((prev) => ({ ...prev, [fieldKey]: next.join(', ') }));
  };

  const handleFileUpload = async (filesList) => {
    const files = Array.from(filesList || []);
    if (!files.length) return;
    setMediaError('');
    setUploadingMedia(true);

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append('images', file));
      const res = await apiClient.post('/admin/products/media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrls = (res.data?.data?.items || []).map((item) => item.url).filter(Boolean);
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
    } catch (err) {
      setMediaError(err?.response?.data?.message || 'Unable to upload product images');
    } finally {
      setUploadingMedia(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (!form.images.includes(trimmed)) {
      setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    }
    setUrlDraft('');
    setMediaError('');
  };

  const handleSetMainImage = (idx) => {
    if (idx <= 0 || idx >= form.images.length) return;
    setForm((prev) => {
      const next = [...prev.images];
      const [chosen] = next.splice(idx, 1);
      next.unshift(chosen);
      return { ...prev, images: next };
    });
  };

  const handleMoveImage = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= form.images.length) return;
    setForm((prev) => {
      const next = [...prev.images];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return { ...prev, images: next };
    });
  };

  const handleRemoveImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmitWithStatus = async (publishFlag) => {
    setFormError('');
    if (!form.name.trim()) return setFormError('Product Name is required.');
    if (!form.SKU.trim()) return setFormError('SKU is required.');
    if (!form.description.trim()) return setFormError('Description is required.');
    if (!form.category) return setFormError('Category is required.');
    if (form.price === '' || Number(form.price) < 0) return setFormError('Valid Price is required.');

    setSavingMode(publishFlag ? 'publish' : 'draft');
    try {
      const payload = {
        name: form.name.trim(),
        slug: toSlug(form.slug || form.name),
        SKU: form.SKU.trim().toUpperCase(),
        description: form.description.trim(),
        images: form.images,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
        category: form.category,
        collectionRef: form.collectionRef || null,
        brand: form.brand || null,
        inventory: Math.max(0, Number(form.inventory || 0)),
        sizes: parseCsv(form.sizesText),
        colors: parseCsv(form.colorsText),
        printMethods: parseCsv(form.printMethodsText),
        printSpecs: form.printSpecs.trim(),
        isCustomizable: Boolean(form.isCustomizable),
        isFeatured: Boolean(form.isFeatured),
        isActive: Boolean(publishFlag),
      };
      await onSubmit(payload);
    } catch (err) {
      setFormError(err?.response?.data?.message || err?.message || 'Unable to save product');
    } finally {
      setSavingMode('');
    }
  };

  if (!isOpen) return null;

  const currentSizes = parseCsv(form.sizesText);
  const currentMethods = parseCsv(form.printMethodsText);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#080D1B]/50 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={editingProduct ? 'Edit Product' : 'Add Product'}
        className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[#E5E7EB] bg-white shadow-2xl transition-transform duration-300"
      >
        {/* Sticky Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F97316]">
              {editingProduct ? 'UPDATE CATALOG RECORD' : 'NEW CATALOG PRODUCT'}
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-[#1F2937]">
              {editingProduct ? editingProduct.name : 'Add Product'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product drawer"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#1F2937]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto bg-[#F8F9FC] p-6">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {formError}
            </div>
          )}

          {/* A. Basic Information */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <SectionHeading letter="A" title="Basic Information" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">
                  Product Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      slug: slugManuallyEdited ? prev.slug : toSlug(nextName),
                    }));
                  }}
                  placeholder="e.g. Heavyweight Boxy Custom Tee"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">Slug</label>
                <input
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setForm((prev) => ({ ...prev, slug: toSlug(e.target.value) }));
                  }}
                  placeholder="heavyweight-boxy-tee"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">SKU *</label>
                <input
                  required
                  value={form.SKU}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, SKU: e.target.value.toUpperCase() }))
                  }
                  placeholder="CD-TEE-015"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs uppercase text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe fabric weight (GSM), cut, and custom printing compatibility..."
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>
            </div>
          </div>

          {/* B. Product Media */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <SectionHeading
              letter="B"
              title="Product Media"
              subtitle="Upload multiple PNG, JPG, or WEBP photos. Index 1 is used as the primary storefront card image."
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files)}
            />

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingMedia}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#E5E7EB] bg-[#F8F9FC] px-4 py-5 text-center transition-colors hover:border-[#F97316] hover:bg-orange-50/40"
              >
                {uploadingMedia ? (
                  <Loader2 className="h-6 w-6 animate-spin text-[#F97316]" />
                ) : (
                  <Upload className="h-6 w-6 text-[#F97316]" />
                )}
                <div>
                  <p className="text-xs font-semibold text-[#1F2937]">
                    {uploadingMedia ? 'Uploading product images...' : 'Click to upload images'}
                  </p>
                  <p className="text-[11px] text-slate-500">PNG, JPG, WEBP up to 5 MB each</p>
                </div>
              </button>

              <div className="flex gap-2">
                <input
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddImageUrl();
                    }
                  }}
                  placeholder="Or paste image path/URL (/images/... or https://...)"
                  className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#1F2937] hover:border-[#F97316] hover:text-[#F97316]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>

              {mediaError && <p className="text-xs font-medium text-red-600">{mediaError}</p>}

              {form.images.length === 0 ? (
                <div className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] px-3 py-3 text-xs text-slate-500">
                  <ImagePlus className="h-4 w-4 text-slate-400" />
                  <span>No images attached yet. Upload files or add a URL above.</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {form.images.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className={`group relative overflow-hidden rounded-lg border bg-white ${
                        idx === 0 ? 'border-[#F97316] ring-1 ring-[#F97316]/30' : 'border-[#E5E7EB]'
                      }`}
                    >
                      <div className="aspect-square w-full overflow-hidden bg-slate-100">
                        <ImageWithFallback
                          src={imgUrl}
                          alt={`Product preview ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      {idx === 0 && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#F97316] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                          <Star className="h-2.5 w-2.5 fill-white" /> Main
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label={`Remove image ${idx + 1}`}
                        className="absolute right-1.5 top-1.5 rounded-md bg-white/90 p-1 text-red-600 shadow-xs transition-colors hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>

                      <div className="flex items-center justify-between border-t border-[#E5E7EB] bg-white px-2 py-1.5">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveImage(idx, -1)}
                            aria-label="Move image left"
                            className="rounded p-0.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === form.images.length - 1}
                            onClick={() => handleMoveImage(idx, 1)}
                            aria-label="Move image right"
                            className="rounded p-0.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => handleSetMainImage(idx)}
                            className="text-[10px] font-semibold text-[#F97316] hover:underline"
                          >
                            Set Main
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* C. Pricing */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <SectionHeading letter="C" title="Pricing" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">
                  Price (INR) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.price}
                  onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                  placeholder="999"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">
                  Compare-at Price (INR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.compareAtPrice}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, compareAtPrice: e.target.value }))
                  }
                  placeholder="1499"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>
            </div>
          </div>

          {/* D. Organization */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <SectionHeading letter="D" title="Organization" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">Category *</label>
                <select
                  required
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">Collection</label>
                <select
                  value={form.collectionRef}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, collectionRef: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
                >
                  <option value="">None</option>
                  {collections.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">Brand</label>
                <select
                  value={form.brand}
                  onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
                >
                  <option value="">{brands.length ? 'None' : 'No brands added'}</option>
                  {brands.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* E. Inventory */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <SectionHeading letter="E" title="Inventory & Variants" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.inventory}
                  onChange={(e) => setForm((prev) => ({ ...prev, inventory: e.target.value }))}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">Colors</label>
                <input
                  value={form.colorsText}
                  onChange={(e) => setForm((prev) => ({ ...prev, colorsText: e.target.value }))}
                  placeholder="Jet Black, Optical White, Bone"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>

              <div className="sm:col-span-3">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-medium text-[#1F2937]">Sizes</label>
                  <div className="flex flex-wrap gap-1">
                    {PRESET_SIZES.map((sz) => {
                      const active = currentSizes.some(
                        (item) => item.toLowerCase() === sz.toLowerCase()
                      );
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleCsvToken('sizesText', sz)}
                          className={`rounded border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            active
                              ? 'border-[#F97316] bg-orange-50 text-[#F97316]'
                              : 'border-[#E5E7EB] text-slate-500 hover:border-slate-400'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <input
                  value={form.sizesText}
                  onChange={(e) => setForm((prev) => ({ ...prev, sizesText: e.target.value }))}
                  placeholder="S, M, L, XL"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>
            </div>
          </div>

          {/* F. Customization */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <SectionHeading letter="F" title="Customization & Print Options" />
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ToggleSwitch
                  checked={form.isCustomizable}
                  onChange={(val) => setForm((prev) => ({ ...prev, isCustomizable: val }))}
                  label="Customizable Product"
                  description="Allow PDF/artwork uploads in Atelier Studio"
                />
                <ToggleSwitch
                  checked={form.isFeatured}
                  onChange={(val) => setForm((prev) => ({ ...prev, isFeatured: val }))}
                  label="Featured Product"
                  description="Highlight in Featured Studio sections"
                />
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-medium text-[#1F2937]">Print Methods</label>
                  <div className="flex flex-wrap gap-1">
                    {PRESET_PRINT_METHODS.map((pm) => {
                      const active = currentMethods.some(
                        (item) => item.toLowerCase() === pm.toLowerCase()
                      );
                      return (
                        <button
                          key={pm}
                          type="button"
                          onClick={() => toggleCsvToken('printMethodsText', pm)}
                          className={`rounded border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            active
                              ? 'border-[#F97316] bg-orange-50 text-[#F97316]'
                              : 'border-[#E5E7EB] text-slate-500 hover:border-slate-400'
                          }`}
                        >
                          {pm}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <input
                  value={form.printMethodsText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, printMethodsText: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1F2937]">
                  Print Specifications
                </label>
                <input
                  value={form.printSpecs}
                  onChange={(e) => setForm((prev) => ({ ...prev, printSpecs: e.target.value }))}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs text-[#1F2937] outline-none focus:border-[#F97316]"
                />
              </div>
            </div>
          </div>

          {/* G. Publishing */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <SectionHeading letter="G" title="Publishing Status" />
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  val: false,
                  title: 'Draft',
                  hint: 'Saved in MongoDB, hidden from customer storefront',
                },
                {
                  val: true,
                  title: 'Published',
                  hint: 'Live across Shop, Catalog & search results',
                },
              ].map((opt) => {
                const selected = form.isActive === opt.val;
                return (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, isActive: opt.val }))}
                    className={`rounded-xl border p-3.5 text-left transition-all ${
                      selected
                        ? 'border-[#F97316] bg-orange-50/60 ring-1 ring-[#F97316]/30'
                        : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#1F2937]">{opt.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{opt.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={Boolean(savingMode)}
            className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={Boolean(savingMode) || uploadingMedia}
              onClick={() => handleSubmitWithStatus(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#1F2937] transition-colors hover:border-[#1F2937] disabled:opacity-50"
            >
              {savingMode === 'draft' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save as Draft</span>
            </button>
            <button
              type="button"
              disabled={Boolean(savingMode) || uploadingMedia}
              onClick={() => handleSubmitWithStatus(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-orange-600 disabled:opacity-50"
            >
              {savingMode === 'publish' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{editingProduct ? 'Save & Publish' : 'Publish Product'}</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
