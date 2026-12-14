const COLOR_PRESETS = [
  {
    match: ['optical white', 'chalk white', 'white'],
    hex: '#F7F7F5',
    isLight: true,
    imageKeywords: ['white', 'optical', 'chalk'],
    overlayRgba: 'rgba(255, 255, 255, 0.28)',
    blendMode: 'screen',
    filterOnDark: 'brightness(1.42) contrast(0.86) saturate(0.75)',
    filterOnLight: 'brightness(1.04) contrast(0.98)',
  },
  {
    match: ['bone', 'cream', 'ivory', 'ecru'],
    hex: '#EAE3D2',
    isLight: true,
    imageKeywords: ['bone', 'cream'],
    overlayRgba: 'rgba(234, 227, 210, 0.32)',
    blendMode: 'multiply',
    filterOnDark: 'brightness(1.32) sepia(0.18) contrast(0.9)',
    filterOnLight: 'brightness(1.0) contrast(1.0)',
  },
  {
    match: ['natural', 'stone', 'sand', 'beige', 'oat'],
    hex: '#DDD4C0',
    isLight: true,
    imageKeywords: ['natural', 'stone', 'sand'],
    overlayRgba: 'rgba(221, 212, 192, 0.35)',
    blendMode: 'multiply',
    filterOnDark: 'brightness(1.26) sepia(0.22) contrast(0.92)',
    filterOnLight: 'brightness(0.98) contrast(1.02)',
  },
  {
    match: ['jet black', 'matte black', 'black', 'onyx'],
    hex: '#141414',
    isLight: false,
    imageKeywords: ['black', 'jet', 'matte'],
    overlayRgba: 'rgba(18, 18, 20, 0.42)',
    blendMode: 'multiply',
    filterOnDark: 'brightness(0.94) contrast(1.06)',
    filterOnLight: 'brightness(0.56) contrast(1.24) saturate(0.8)',
  },
  {
    match: ['charcoal', 'graphite', 'espresso'],
    hex: '#383B42',
    isLight: false,
    imageKeywords: ['charcoal', 'graphite'],
    overlayRgba: 'rgba(56, 59, 66, 0.36)',
    blendMode: 'multiply',
    filterOnDark: 'brightness(1.04) contrast(1.02)',
    filterOnLight: 'brightness(0.72) contrast(1.14) saturate(0.85)',
  },
  {
    match: ['slate', 'ash', 'heather', 'grey', 'gray', 'silver'],
    hex: '#7C8594',
    isLight: false,
    imageKeywords: ['slate', 'grey', 'gray', 'ash'],
    overlayRgba: 'rgba(124, 133, 148, 0.3)',
    blendMode: 'multiply',
    filterOnDark: 'brightness(1.18) contrast(0.95) saturate(0.75)',
    filterOnLight: 'brightness(0.86) contrast(1.06) saturate(0.8)',
  },
  {
    match: ['navy', 'midnight', 'indigo'],
    hex: '#1E293B',
    isLight: false,
    imageKeywords: ['navy', 'midnight'],
    overlayRgba: 'rgba(30, 41, 59, 0.44)',
    blendMode: 'multiply',
    filterOnDark: 'brightness(0.98) saturate(1.15) hue-rotate(195deg)',
    filterOnLight: 'brightness(0.68) contrast(1.15) saturate(1.25)',
  },
  {
    match: ['olive', 'sage', 'forest', 'moss', 'green'],
    hex: '#4A5D4E',
    isLight: false,
    imageKeywords: ['olive', 'sage', 'forest', 'green'],
    overlayRgba: 'rgba(74, 93, 78, 0.4)',
    blendMode: 'multiply',
    filterOnDark: 'brightness(1.05) contrast(1.05)',
    filterOnLight: 'brightness(0.8) contrast(1.08)',
  },
  {
    match: ['orange', 'rust', 'terracotta', 'burnt'],
    hex: '#C85A28',
    isLight: false,
    imageKeywords: ['orange', 'rust', 'terracotta'],
    overlayRgba: 'rgba(200, 90, 40, 0.36)',
    blendMode: 'multiply',
    filterOnDark: 'brightness(1.1) contrast(1.06)',
    filterOnLight: 'brightness(0.9) saturate(1.25)',
  },
  {
    match: ['burgundy', 'maroon', 'wine', 'crimson', 'red'],
    hex: '#7F1D1D',
    isLight: false,
    imageKeywords: ['burgundy', 'maroon', 'red'],
    overlayRgba: 'rgba(127, 29, 29, 0.4)',
    blendMode: 'multiply',
    filterOnDark: 'brightness(1.04) contrast(1.08)',
    filterOnLight: 'brightness(0.76) contrast(1.12)',
  },
];

const PRODUCT_COLOR_GALLERY_MAP = {
  'heavyweight-boxy-tee': {
    'jet black': '/images/product-tee-black.jpg',
    'optical white': '/images/product-tee-white.jpg',
    slate: '/images/product-tee-slate.jpg',
  },
  'atelier-oversized-tee': {
    'optical white': '/images/product-tee-white.jpg',
    'jet black': '/images/product-tee-black.jpg',
  },
  'studio-fleece-hoodie': {
    bone: '/images/product-hoodie-bone.jpg',
    'jet black': '/images/product-hoodie-black.jpg',
  },
  'monolith-crewneck-sweatshirt': {
    charcoal: '/images/product-crew-charcoal.jpg',
    'optical white': '/images/product-crew-white.jpg',
  },
  'heavy-canvas-studio-tote': {
    natural: '/images/product-tote-natural.jpg',
    'jet black': '/images/product-tote-black.jpg',
  },
  'structured-twill-cap': {
    'jet black': '/images/product-cap-black.jpg',
    stone: '/images/product-cap-stone.jpg',
  },
  'personalized-ceramic-tumbler': {
    'matte black': '/images/product-mug-matte.jpg',
    'chalk white': '/images/product-mug-white.jpg',
  },
};

function inferBaseImageIsLight(imageUrl = '') {
  const normalized = String(imageUrl).toLowerCase();
  return (
    normalized.includes('white') ||
    normalized.includes('bone') ||
    normalized.includes('natural') ||
    normalized.includes('cream') ||
    normalized.includes('stone')
  );
}

export function getColorMeta(colorName = '') {
  const normalized = String(colorName).trim().toLowerCase();
  const preset = COLOR_PRESETS.find((item) =>
    item.match.some((token) => normalized === token || normalized.includes(token))
  );

  if (preset) {
    return preset;
  }

  return {
    match: [normalized],
    hex: '#525252',
    isLight: false,
    imageKeywords: normalized ? normalized.split(/\s+/) : [],
    overlayRgba: 'rgba(82, 82, 82, 0.25)',
    blendMode: 'multiply',
    filterOnDark: 'none',
    filterOnLight: 'brightness(0.92) contrast(1.05)',
  };
}

export function getProductVariantGallery(product) {
  const baseGallery = [
    product?.image,
    ...(Array.isArray(product?.gallery) ? product.gallery : []),
  ].filter(Boolean);

  const slugKey = String(product?.slug || '').trim().toLowerCase();
  const slugVariants = PRODUCT_COLOR_GALLERY_MAP[slugKey]
    ? Object.values(PRODUCT_COLOR_GALLERY_MAP[slugKey])
    : [];

  return [...new Set([...baseGallery, ...slugVariants])];
}

export function resolveColorPreview(product, selectedColor) {
  const colorMeta = getColorMeta(selectedColor);
  const slugKey = String(product?.slug || '').trim().toLowerCase();
  const colorKey = String(selectedColor || '').trim().toLowerCase();

  const candidates = getProductVariantGallery(product);
  const matchedFromGallery = candidates.find((url) => {
    const lowerUrl = String(url).toLowerCase();
    return colorMeta.imageKeywords.some((kw) => kw && lowerUrl.includes(kw));
  });

  const mappedVariantImage = PRODUCT_COLOR_GALLERY_MAP[slugKey]?.[colorKey] || '';
  const matchedImage = matchedFromGallery || mappedVariantImage;
  const resolvedImage = matchedImage || product?.image || '/images/product-tee-black.jpg';
  const baseIsLight = inferBaseImageIsLight(resolvedImage);

  if (matchedImage) {
    return {
      colorMeta,
      resolvedImage,
      hasMatchedPhoto: true,
      imageFilter: 'none',
      overlayStyle: null,
    };
  }

  const samePolarity = baseIsLight === colorMeta.isLight;
  return {
    colorMeta,
    resolvedImage,
    hasMatchedPhoto: false,
    imageFilter: baseIsLight ? colorMeta.filterOnLight : colorMeta.filterOnDark,
    overlayStyle: samePolarity
      ? null
      : {
          backgroundColor: colorMeta.overlayRgba,
          mixBlendMode: colorMeta.blendMode,
        },
  };
}
