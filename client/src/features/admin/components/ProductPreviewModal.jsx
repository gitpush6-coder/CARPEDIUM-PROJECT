import { useState, useEffect } from 'react';
import { X, ExternalLink, Pencil, PackageCheck } from 'lucide-react';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import { AdminStatusBadge } from './AdminUI.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';

export default function ProductPreviewModal({ product, onClose, onEdit }) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  useEffect(() => {
    setActiveImgIdx(0);
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const images = Array.isArray(product.images) && product.images.length
    ? product.images
    : ['/images/product-tee-black.svg'];
  const currentImg = images[activeImgIdx] || images[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#080D1B]/55 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Preview ${product.name}`}
        className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-semibold text-slate-500">{product.SKU}</span>
            <AdminStatusBadge status={product.isActive ? 'published' : 'draft'} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product preview"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#1F2937]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-slate-100">
              <ImageWithFallback
                src={currentImg}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    className={`aspect-square overflow-hidden rounded-lg border transition-all ${
                      i === activeImgIdx
                        ? 'border-[#F97316] ring-1 ring-[#F97316]'
                        : 'border-[#E5E7EB] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ImageWithFallback src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between space-y-4 md:col-span-7">
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F97316]">
                  {product.category?.name || 'Uncategorized'}
                  {product.collectionRef?.name ? ` · ${product.collectionRef.name}` : ''}
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#1F2937]">{product.name}</h2>
              </div>

              <div className="flex items-baseline gap-2.5">
                <span className="text-xl font-bold text-[#1F2937]">
                  {formatCurrency(product.price)}
                </span>
                {product.compareAtPrice > product.price && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>

              <p className="text-xs leading-relaxed text-slate-600">{product.description}</p>

              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FC] p-3.5 text-xs">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                    Inventory
                  </span>
                  <span className="font-semibold text-[#1F2937]">
                    {product.inventory} units ({product.inventory > 0 ? 'In Stock' : 'Out of Stock'})
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                    Brand
                  </span>
                  <span className="font-semibold text-[#1F2937]">
                    {product.brand?.name || 'Carpe Diem Atelier'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                    Sizes
                  </span>
                  <span className="font-medium text-slate-700">
                    {product.sizes?.join(', ') || 'Standard'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                    Colors
                  </span>
                  <span className="font-medium text-slate-700">
                    {product.colors?.join(', ') || 'Standard'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-[#E5E7EB] px-3 py-2.5 text-xs text-slate-600">
                <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                <div>
                  <p className="font-semibold text-[#1F2937]">
                    {product.isCustomizable ? 'Customization Enabled' : 'Standard Blank Only'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {(product.printMethods || []).join(', ')} · {product.printSpecs}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E5E7EB] pt-4">
              {product.isActive && (
                <a
                  href={`/product/${product.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#1F2937] hover:border-[#F97316] hover:text-[#F97316]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>View Storefront</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(product);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Product</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
