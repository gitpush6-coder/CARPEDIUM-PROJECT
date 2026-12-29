export const DEFAULT_PRINTABLE_AREAS = {
  'Front Center': { x: 28, y: 26, width: 44, height: 48, maxDpiWidth: 3600 },
  'Left Chest': { x: 54, y: 26, width: 18, height: 18, maxDpiWidth: 1200 },
  'Right Chest': { x: 28, y: 26, width: 18, height: 18, maxDpiWidth: 1200 },
  'Full Front': { x: 22, y: 20, width: 56, height: 58, maxDpiWidth: 4200 },
  'Full Back': { x: 24, y: 20, width: 52, height: 56, maxDpiWidth: 4200 },
  'Left Sleeve': { x: 34, y: 32, width: 32, height: 30, maxDpiWidth: 1200 },
  'Right Sleeve': { x: 34, y: 32, width: 32, height: 30, maxDpiWidth: 1200 },
};

export function normalizeProduct(raw) {
  if (!raw) return null;
  const images =
    Array.isArray(raw.images) && raw.images.length > 0
      ? raw.images
      : raw.image
      ? [raw.image]
      : ['/images/product-tee-black.jpg'];

  const price = Number(raw.price || 0);
  const compareAtPrice = raw.compareAtPrice ? Number(raw.compareAtPrice) : null;
  const discountPercent =
    compareAtPrice && compareAtPrice > price
      ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
      : 0;

  const decorationMethods = Array.isArray(raw.decorationMethods)
    ? raw.decorationMethods
    : [];
  const hasDecorationSupport = Boolean(raw.isCustomizable || raw.customizable || decorationMethods.length > 0);

  return {
    id: raw._id || raw.id,
    _id: raw._id || raw.id,
    slug: raw.slug,
    title: raw.name || raw.title || 'Untitled Product',
    name: raw.name || raw.title || 'Untitled Product',
    SKU: raw.SKU || '',
    shortDescription: raw.shortDescription || '',
    greatFor: raw.greatFor || '',
    decorationMethods,
    catalogEnabled: Boolean(raw.catalogEnabled),
    catalogDisplayOrder:
      typeof raw.catalogDisplayOrder === 'number' ? raw.catalogDisplayOrder : null,
    category: typeof raw.category === 'object' ? raw.category?.name || '' : raw.category || '',
    categoryId: typeof raw.category === 'object' ? raw.category?._id : raw.category,
    collection:
      typeof raw.collectionRef === 'object'
        ? raw.collectionRef?.name || ''
        : raw.collection || '',
    price,
    compareAtPrice,
    discountPercent,
    badge:
      raw.badge ||
      (discountPercent > 0 ? `${discountPercent}% OFF` : hasDecorationSupport ? 'CUSTOMIZABLE' : ''),
    customizable: hasDecorationSupport,
    isCustomizable: hasDecorationSupport,
    inventory: typeof raw.inventory === 'number' ? raw.inventory : 0,
    sizes: Array.isArray(raw.sizes) ? raw.sizes : [],
    colors: Array.isArray(raw.colors) ? raw.colors : [],
    printMethods:
      Array.isArray(raw.printMethods) && raw.printMethods.length
        ? raw.printMethods
        : decorationMethods.length
          ? decorationMethods
          : ['DTF High-Def', 'Screen Transfer', 'Sublimation'],
    printPlacements:
      Array.isArray(raw.printPlacements) && raw.printPlacements.length
        ? raw.printPlacements
        : Object.keys(DEFAULT_PRINTABLE_AREAS),
    printableAreas: raw.printableAreas || DEFAULT_PRINTABLE_AREAS,
    additionalCharges: raw.additionalCharges || {
      sizeSurcharges: {},
      colorSurcharges: {},
      printMethodCharges: { 'DTF High-Def': 150, 'Screen Transfer': 200, Sublimation: 180 },
      placementCharges: {
        'Front Center': 0,
        'Left Chest': 0,
        'Right Chest': 0,
        'Full Front': 100,
        'Full Back': 100,
        'Left Sleeve': 80,
        'Right Sleeve': 80,
      },
    },
    image: images[0],
    gallery: images,
    description: raw.description || '',
    printSpecs: raw.printSpecs || 'Print-ready PDF & 300 DPI PNG supported',
  };
}
