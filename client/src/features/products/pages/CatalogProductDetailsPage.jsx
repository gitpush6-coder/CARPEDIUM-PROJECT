import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Minus, Plus, Upload, ZoomIn, Truck, ShieldCheck, MessageSquare } from 'lucide-react';
import Badge from '../../../components/ui/Badge.jsx';
import Button from '../../../components/ui/Button.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import PageLoader from '../../../components/common/PageLoader.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import SectionHeading from '../../../components/common/SectionHeading.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { normalizeProduct } from '../../../utils/normalizeProduct.js';
import { parseApiError } from '../../../utils/apiError.js';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import {
  getColorMeta,
  getProductVariantGallery,
  resolveColorPreview,
} from '../../../utils/garmentColors.js';
import { syncAddToCart } from '../../../store/slices/cartSlice.js';
import { syncToggleWishlist, selectWishlistItems } from '../../../store/slices/wishlistSlice.js';
import { showToast } from '../../../store/slices/uiSlice.js';

export default function CatalogProductDetailsPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const wishlistItems = useSelector(selectWishlistItems);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    setIsZoomed(false);

    catalogService
      .getProductBySlug(slug)
      .then((raw) => {
        if (!active) return;
        const normalized = normalizeProduct(raw);
        setProduct(normalized);
        if (normalized) {
          const initialColor = normalized.colors[0] || '';
          const initialPreview = resolveColorPreview(normalized, initialColor);
          setSelectedSize(normalized.sizes[0] || '');
          setSelectedColor(initialColor);
          setSelectedImage(initialPreview.resolvedImage || normalized.image);
          setQuantity(1);
        }
        return catalogService.getProducts({ sort: 'newest', limit: 6 }).then((listData) => {
          if (!active || !listData) return;
          const others = (listData.items || [])
            .map(normalizeProduct)
            .filter((p) => p && p.slug !== slug)
            .slice(0, 4);
          setRelatedProducts(others);
        });
      })
      .catch((err) => {
        if (!active) return;
        setProduct(null);
        if (err?.response?.status !== 404) {
          setError(parseApiError(err, 'Unable to load catalog product details.'));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (isLoading) {
    return <PageLoader label="Loading catalog piece..." />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ApiErrorBanner error={error} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-black">Catalog Item Not Found</h1>
        <p className="mt-2 text-sm text-neutral-600">
          The requested item could not be found in the Catalog.
        </p>
        <Link
          to="/catalog"
          className="mt-6 inline-block bg-black px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white"
        >
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlistItems.some((item) => item.id === product.id);
  const gallery = getProductVariantGallery(product);
  const colorPreview = resolveColorPreview(product, selectedColor);
  const displayImage = selectedImage || colorPreview.resolvedImage || product.image;
  const inStock = product.inventory > 0;
  const priceReady = Number.isFinite(Number(product.price)) && Number(product.price) > 0;
  const detailUrl = `/catalog/${product.slug}`;
  const quoteUrl = `/contact?subject=${encodeURIComponent(`Quote Request: ${product.title}`)}&product=${encodeURIComponent(product.title)}`;
  const activeMethods = product.decorationMethods.length
    ? product.decorationMethods
    : product.printMethods;

  const handleSelectColor = (color) => {
    setSelectedColor(color);
    const nextPreview = resolveColorPreview(product, color);
    if (nextPreview?.resolvedImage) {
      setSelectedImage(nextPreview.resolvedImage);
      setIsZoomed(false);
    }
  };

  const handleAddToCart = async () => {
    if (!inStock || !priceReady) return;
    const res = await dispatch(
      syncAddToCart({
        productId: product.id,
        slug: product.slug,
        title: product.title,
        price: product.price,
        image: displayImage,
        size: selectedSize || 'N/A',
        color: selectedColor || 'N/A',
        quantity,
      })
    );
    if (syncAddToCart.fulfilled.match(res)) {
      dispatch(showToast({ message: `Added ${quantity} x ${product.title} to bag` }));
    } else {
      dispatch(showToast({ message: res.payload || 'Unable to add item to bag', variant: 'error' }));
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <nav className="mb-6 text-xs uppercase tracking-[0.12em] text-neutral-500">
        <Link to="/" className="hover:text-black">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/catalog" className="hover:text-black">Catalog</Link>
        <span className="mx-2">/</span>
        <span className="text-black">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <div
            onClick={() => setIsZoomed((z) => !z)}
            className="relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden border border-neutral-200 bg-neutral-100"
          >
            <ImageWithFallback
              key={displayImage}
              src={displayImage}
              alt={`${product.title}${selectedColor ? ` — ${selectedColor}` : ''}`}
              className={`h-full w-full object-cover transition-transform duration-500 ${
                isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
              }`}
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 border border-neutral-300 bg-white/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-black">
              <ZoomIn className="h-3 w-3" />
              {isZoomed ? 'Reset Zoom' : 'Click to Zoom'}
            </span>
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-3">
              {gallery.map((imgUrl) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => {
                    setSelectedImage(imgUrl);
                    setIsZoomed(false);
                  }}
                  className={`h-20 w-16 overflow-hidden border ${
                    selectedImage === imgUrl ? 'border-black' : 'border-neutral-200'
                  }`}
                >
                  <ImageWithFallback
                    src={imgUrl}
                    alt={`${product.title} thumbnail`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-[0.14em] text-neutral-500">
                {product.category || 'Catalog Piece'}
              </span>
              {product.badge && <Badge>{product.badge}</Badge>}
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
              {product.title}
            </h1>
            <div className="mt-3 flex items-baseline gap-3">
              <p className="text-xl font-semibold text-black">
                {priceReady ? formatCurrency(product.price) : 'Quote Based Pricing'}
              </p>
              {priceReady && product.compareAtPrice && product.compareAtPrice > product.price && (
                <p className="text-sm text-neutral-400 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-neutral-600">{product.description}</p>

          <div className="space-y-2 border-y border-neutral-200 py-4 text-xs">
            <p className="font-medium uppercase tracking-[0.12em] text-neutral-800">
              SKU: {product.SKU || 'N/A'} · Print Spec: {product.printSpecs}
            </p>
            {product.greatFor && (
              <p className="text-neutral-700">
                <span className="font-semibold text-black">Great for:</span> {product.greatFor}
              </p>
            )}
            {activeMethods.length > 0 && (
              <p className="text-neutral-700">
                <span className="font-semibold text-black">Made with:</span>{' '}
                {activeMethods.join(', ')}
              </p>
            )}
            <p className="text-neutral-600">
              Availability:{' '}
              {inStock ? `${product.inventory} units in stock` : 'Currently out of stock'}
            </p>
          </div>

          {product.sizes.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                Size: {selectedSize}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-12 border px-3.5 py-2 text-xs font-medium uppercase ${
                      selectedSize === size
                        ? 'border-black bg-black text-white'
                        : 'border-neutral-300 bg-white text-black hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                Color: {selectedColor}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.colors.map((color) => {
                  const colorMeta = getColorMeta(color);
                  const isSelected = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectColor(color)}
                      className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-all duration-200 ${
                        isSelected
                          ? 'border-black bg-black text-white shadow-sm'
                          : 'border-neutral-300 bg-white text-black hover:border-black'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full border ${
                          isSelected ? 'border-white/60' : 'border-neutral-300'
                        }`}
                        style={{ backgroundColor: colorMeta.hex }}
                      />
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {inStock && priceReady && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                Quantity
              </p>
              <div className="mt-2.5 inline-flex items-center border border-neutral-300">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-black hover:bg-neutral-100"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.inventory), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-2.5 text-black hover:bg-neutral-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            {priceReady && inStock ? (
              <Button size="lg" className="flex-1" onClick={handleAddToCart}>
                Add to Shopping Bag
              </Button>
            ) : (
              <Link
                to={quoteUrl}
                className="flex flex-1 items-center justify-center gap-2 bg-black px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-neutral-800"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Add to Quote / Request Price</span>
              </Link>
            )}
            <Button
              size="lg"
              variant="secondary"
              onClick={() => dispatch(syncToggleWishlist(product))}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-black text-black' : ''}`} />
              <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
            </Button>
          </div>

          {product.customizable && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  { type: 'image', label: 'Upload Image' },
                  { type: 'pdf', label: 'Upload PDF' },
                ].map((upload) => (
                  <Link
                    key={upload.type}
                    to={`/customize?product=${encodeURIComponent(product.slug)}&size=${encodeURIComponent(selectedSize)}&color=${encodeURIComponent(selectedColor)}&fileType=${upload.type}&returnTo=${encodeURIComponent(detailUrl)}`}
                    className="flex items-center justify-center gap-2 border border-neutral-300 bg-white px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-black transition-colors hover:border-black hover:bg-neutral-50"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{upload.label}</span>
                  </Link>
                ))}
              </div>
              <Link
                to={`/customize?product=${encodeURIComponent(product.slug)}&size=${encodeURIComponent(selectedSize)}&color=${encodeURIComponent(selectedColor)}&returnTo=${encodeURIComponent(detailUrl)}`}
                className="flex items-center justify-center gap-2 border border-black bg-neutral-50 px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-black transition-colors hover:bg-neutral-100"
              >
                <Upload className="h-4 w-4" />
                <span>Customize This Product (PDF / Logo / Text)</span>
              </Link>
            </div>
          )}

          <div className="flex items-center justify-between border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs">
            <span className="text-neutral-700">Ordering in bulk or need a custom quote?</span>
            <Link
              to={quoteUrl}
              className="font-semibold uppercase tracking-[0.12em] text-black underline underline-offset-4 hover:text-orange-600"
            >
              Ask for a Quote
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-neutral-200 pt-4 text-xs text-neutral-600 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-black" />
              <span>Free shipping on orders above ₹2,500</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-black" />
              <span>Original uploaded artwork preserved</span>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-neutral-200 pt-12">
          <SectionHeading
            eyebrow="CONTINUE EXPLORING"
            title="Related Catalog Pieces"
            actionLabel="View Catalog"
            actionTo="/catalog"
          />
          <ProductGrid products={relatedProducts} productPath="/catalog" />
        </section>
      )}
    </div>
  );
}

