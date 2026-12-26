import { useEffect, useMemo, useState } from 'react';
import { FileText } from 'lucide-react';
import apiClient from '../../../services/apiClient.js';
import { DEFAULT_PRINTABLE_AREAS } from '../../../utils/normalizeProduct.js';
import { resolveColorPreview } from '../../../utils/garmentColors.js';

const OBJECT_ID = /^[a-f\d]{24}$/i;

export default function CustomizedProductPreview({
  productImage,
  productGallery = [],
  productTitle = 'Product',
  productSlug = '',
  color = '',
  placement = 'Front Center',
  printableArea,
  elements = [],
  designId = null,
  className = 'relative aspect-[4/5] overflow-hidden border border-neutral-200 bg-neutral-50',
}) {
  const imageElements = useMemo(
    () => elements.filter((element) => element.type === 'image'),
    [elements]
  );
  const fallbackImageId = imageElements.find((element) => !element.designId)?.id;
  const layers = imageElements.map((element) => ({
    ...element,
    fileId: element.designId || (element.id === fallbackImageId ? designId : null),
  }));
  const fileIds = [...new Set(
    layers.map((element) => element.fileId).filter((id) => OBJECT_ID.test(String(id || '')))
  )];
  const referenceKey = fileIds.join('|');
  const [imageUrls, setImageUrls] = useState({});

  useEffect(() => {
    let cancelled = false;
    const objectUrls = [];
    setImageUrls({});

    for (const id of fileIds) {
      apiClient
        .get(`/designs/${id}/file`, { responseType: 'blob' })
        .then((response) => {
          const objectUrl = URL.createObjectURL(response.data);
          if (cancelled) {
            URL.revokeObjectURL(objectUrl);
            return;
          }
          objectUrls.push(objectUrl);
          setImageUrls((previous) => ({ ...previous, [id]: objectUrl }));
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
      objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
    };
  }, [referenceKey]);

  const colorPreview = resolveColorPreview(
    { slug: productSlug, image: productImage, gallery: productGallery },
    color
  );
  const area =
    printableArea ||
    DEFAULT_PRINTABLE_AREAS[placement] ||
    DEFAULT_PRINTABLE_AREAS['Front Center'];

  return (
    <div className={className} aria-label={`${productTitle} customized preview`}>
      <div className="absolute inset-0" style={{ filter: colorPreview.imageFilter }}>
        <img
          src={colorPreview.resolvedImage}
          alt={productTitle}
          className="h-full w-full object-cover"
        />
        {colorPreview.overlayStyle && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              ...colorPreview.overlayStyle,
              WebkitMaskImage: 'radial-gradient(ellipse 68% 76% at 50% 52%, black 55%, transparent 100%)',
              maskImage: 'radial-gradient(ellipse 68% 76% at 50% 52%, black 55%, transparent 100%)',
            }}
          />
        )}
      </div>
      <div
        className="absolute"
        style={{
          left: `${area.x}%`,
          top: `${area.y}%`,
          width: `${area.width}%`,
          height: `${area.height}%`,
        }}
      >
        {elements.map((element) => {
          const imageLayer = layers.find((layer) => layer.id === element.id);
          const source = element.previewUrl || imageUrls[imageLayer?.fileId];
          return (
            <div
              key={element.id}
              className="absolute flex items-center justify-center"
              style={{
                left: `${50 + (Number(element.x) || 0)}%`,
                top: `${50 + (Number(element.y) || 0)}%`,
                zIndex: element.zIndex || 1,
                transform: `translate(-50%, -50%) scale(${Number(element.scale) || 1}) rotate(${Number(element.rotation) || 0}deg)`,
              }}
            >
              {element.type === 'text' ? (
                <span
                  style={{
                    fontFamily: element.fontFamily || 'Inter, sans-serif',
                    fontSize: `${element.fontSize || 18}px`,
                    fontWeight: element.bold ? 700 : 400,
                    fontStyle: element.italic ? 'italic' : 'normal',
                    color: element.color || '#000000',
                    textAlign: element.textAlign || 'center',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {element.text || 'TEXT'}
                </span>
              ) : element.type === 'pdf' ? (
                <span className="flex flex-col items-center border border-black bg-white/95 px-2 py-1 text-center text-[8px]">
                  <FileText className="h-4 w-4" />
                  {element.name || 'Original PDF'}
                </span>
              ) : source ? (
                <img
                  src={source}
                  alt={element.name || 'Uploaded design'}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="border border-dashed border-neutral-500 bg-white/70 px-2 py-1 text-[8px] text-neutral-600">
                  Loading design preview
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
