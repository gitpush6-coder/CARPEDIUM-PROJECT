import { useState, useRef, useEffect } from 'react';
import {
  FileText,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  Maximize2,
  AlignCenterHorizontal,
  AlignCenterVertical,
} from 'lucide-react';
import apiClient from '../../../services/apiClient.js';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import { DEFAULT_PRINTABLE_AREAS } from '../../../utils/normalizeProduct.js';
import { resolveColorPreview } from '../utils/garmentColors.js';

export default function DesignUploadPreview({
  product,
  selectedColor,
  placement,
  elements = [],
  activeElementId,
  onSelectElement,
  onUpdateElement,
  onAutoFit,
  onCenterElement,
}) {
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [fetchedUrls, setFetchedUrls] = useState({});
  const areaRef = useRef(null);
  const dragRef = useRef(null);

  const missingPreviewIds = elements
    .filter((el) => el.type === 'image' && !el.previewUrl && el.designId)
    .map((el) => String(el.designId));
  const missingKey = [...new Set(missingPreviewIds)].join('|');

  useEffect(() => {
    if (!missingKey) return undefined;
    let cancelled = false;
    const createdUrls = [];
    for (const id of missingKey.split('|')) {
      apiClient
        .get(`/designs/${id}/file`, { responseType: 'blob' })
        .then((res) => {
          const url = URL.createObjectURL(res.data);
          if (cancelled) {
            URL.revokeObjectURL(url);
            return;
          }
          createdUrls.push(url);
          setFetchedUrls((prev) => ({ ...prev, [id]: url }));
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [missingKey]);

  const activeColorLabel = selectedColor || product?.colors?.[0] || '';
  const colorPreview = resolveColorPreview(product, activeColorLabel);

  const area =
    (product.printableAreas && product.printableAreas[placement]) ||
    DEFAULT_PRINTABLE_AREAS[placement] ||
    DEFAULT_PRINTABLE_AREAS['Front Center'];

  const activeElement = elements.find((el) => el.id === activeElementId) || null;

  const isOutOfBounds =
    activeElement &&
    (Math.abs(activeElement.x) > 45 || Math.abs(activeElement.y) > 45 || activeElement.scale > 1.35);

  const handlePointerDown = (e, el) => {
    e.stopPropagation();
    onSelectElement(el.id);
    if (el.locked) return;
    setIsDragging(true);
    dragRef.current = {
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current || !areaRef.current) return;
    const rect = areaRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - dragRef.current.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragRef.current.startY) / rect.height) * 100;
    onUpdateElement(dragRef.current.id, {
      x: Math.max(-60, Math.min(60, Number((dragRef.current.origX + dxPct).toFixed(1)))),
      y: Math.max(-60, Math.min(60, Number((dragRef.current.origY + dyPct).toFixed(1)))),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragRef.current = null;
  };

  return (
    <div className="space-y-4 border border-neutral-200 bg-white p-5 lg:sticky lg:top-24">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-500">
            LIVE PRINT STUDIO
          </p>
          <h2 className="text-sm font-semibold text-black">{product.title}</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(1))))}
            aria-label="Zoom out preview"
            className="border border-neutral-300 p-1.5 text-black hover:border-black"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(1))))}
            aria-label="Zoom in preview"
            className="border border-neutral-300 p-1.5 text-black hover:border-black"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <span className="border border-black bg-black px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-white">
            {placement}
          </span>
          {activeColorLabel ? (
            <span className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-black">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border border-neutral-300 transition-colors duration-200"
                style={{ backgroundColor: colorPreview.colorMeta.hex }}
              />
              {activeColorLabel}
            </span>
          ) : null}
        </div>
      </div>

      <div
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden border border-neutral-200 bg-neutral-50 select-none"
      >
        <div
          style={{ transform: `scale(${zoom})`, transition: 'transform 150ms ease' }}
          className="relative h-full w-full"
        >
          <div
            className="relative h-full w-full transition-[filter] duration-300"
            style={{ filter: colorPreview.imageFilter }}
          >
            <ImageWithFallback
              key={colorPreview.resolvedImage}
              src={colorPreview.resolvedImage}
              alt={`${product.title}${activeColorLabel ? ` — ${activeColorLabel}` : ''}`}
              className="h-full w-full object-cover"
            />
            {colorPreview.overlayStyle ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-colors duration-300"
                style={{
                  ...colorPreview.overlayStyle,
                  WebkitMaskImage:
                    'radial-gradient(ellipse 68% 76% at 50% 52%, black 55%, transparent 100%)',
                  maskImage:
                    'radial-gradient(ellipse 68% 76% at 50% 52%, black 55%, transparent 100%)',
                }}
              />
            ) : null}
          </div>

          <div
            ref={areaRef}
            style={{
              left: `${area.x}%`,
              top: `${area.y}%`,
              width: `${area.width}%`,
              height: `${area.height}%`,
            }}
            className={`absolute border border-dashed ${
              isOutOfBounds ? 'border-red-500 bg-red-500/5' : 'border-black/60'
            }`}
          >
            {isDragging && (
              <>
                <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/30" />
                <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/30" />
              </>
            )}

            {elements.map((el) => {
              const isSelected = el.id === activeElementId;
              return (
                <div
                  key={el.id}
                  onPointerDown={(e) => handlePointerDown(e, el)}
                  style={{
                    left: `${50 + el.x}%`,
                    top: `${50 + el.y}%`,
                    zIndex: el.zIndex || 1,
                    transform: `translate(-50%, -50%) scale(${el.scale}) rotate(${el.rotation}deg)`,
                  }}
                  className={`absolute flex items-center justify-center ${
                    el.locked ? 'cursor-not-allowed' : 'cursor-move'
                  } ${isSelected ? 'ring-1 ring-black ring-offset-1' : ''}`}
                >
                  {el.type === 'text' ? (
                    <span
                      style={{
                        fontFamily: el.fontFamily,
                        fontSize: `${el.fontSize}px`,
                        fontWeight: el.bold ? '700' : '400',
                        fontStyle: el.italic ? 'italic' : 'normal',
                        color: el.color,
                        textAlign: el.textAlign,
                        whiteSpace: 'nowrap',
                      }}
                      className="px-1"
                    >
                      {el.text || 'TEXT'}
                    </span>
                  ) : el.type === 'pdf' ? (
                    <div className="flex flex-col items-center border border-black bg-white/95 px-3 py-2 text-center shadow-sm">
                      <FileText className="h-6 w-6 text-black" />
                      <span className="mt-1 max-w-[90px] truncate text-[9px] font-medium text-black">
                        {el.name}
                      </span>
                      <span className="text-[8px] uppercase text-neutral-500">Original PDF</span>
                    </div>
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
                      <img
                        src={el.previewUrl || fetchedUrls[String(el.designId || '')]}
                        alt={el.name}
                        draggable={false}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {activeElement && (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-neutral-200 bg-neutral-50 px-3 py-2 text-[11px]">
          <span className="font-medium text-black truncate max-w-[160px]">
            Active: {activeElement.type === 'text' ? activeElement.text : activeElement.name}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAutoFit(activeElement.id)}
              title="Auto Fit inside print area"
              className="inline-flex items-center gap-1 border border-neutral-300 bg-white px-2 py-1 hover:border-black"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Auto Fit</span>
            </button>
            <button
              type="button"
              onClick={() => onCenterElement(activeElement.id, 'x')}
              title="Center Horizontally"
              className="border border-neutral-300 bg-white p-1 hover:border-black"
            >
              <AlignCenterHorizontal className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onCenterElement(activeElement.id, 'y')}
              title="Center Vertically"
              className="border border-neutral-300 bg-white p-1 hover:border-black"
            >
              <AlignCenterVertical className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {isOutOfBounds && (
        <div className="flex items-center gap-2 border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>Artwork may extend beyond the {placement} print boundary. Click Auto Fit to center and resize proportionally.</span>
        </div>
      )}

      {activeElement?.lowResWarning && (
        <div className="flex items-center gap-2 border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{activeElement.lowResWarning}</span>
        </div>
      )}

      <p className="text-[11px] text-neutral-500">
        Screen preview only. Original uploaded PDFs and high-res files are preserved unaltered for production printing.
      </p>
    </div>
  );
}
