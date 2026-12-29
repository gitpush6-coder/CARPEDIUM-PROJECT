import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import Badge from '../../../components/ui/Badge.jsx';
import Button from '../../../components/ui/Button.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import { syncAddToCart } from '../../../store/slices/cartSlice.js';
import { syncToggleWishlist, selectWishlistItems } from '../../../store/slices/wishlistSlice.js';
import { showToast } from '../../../store/slices/uiSlice.js';

export default function ProductCard({ product, productPath = '/product' }) {
  const dispatch = useDispatch();
  const wishlistItems = useSelector(selectWishlistItems);
  const isWishlisted = wishlistItems.some((item) => item.id === product.id);
  const [heartPopping, setHeartPopping] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [qvSize, setQvSize] = useState(product.sizes?.[0] || 'N/A');
  const [qvColor, setQvColor] = useState(product.colors?.[0] || 'N/A');

  const secondaryImage = product.gallery?.[1] || null;
  const inStock = product.inventory > 0;
  const priceReady = Number.isFinite(Number(product.price)) && Number(product.price) > 0;
  const detailUrl = `${productPath}/${product.slug}`;
  const customizeUrl = `/customize?product=${encodeURIComponent(product.slug)}&returnTo=${encodeURIComponent(detailUrl)}`;

  const handleQuickAdd = async (size = product.sizes?.[0] || 'N/A', color = product.colors?.[0] || 'N/A') => {
    if (!inStock || !priceReady) return;
    const res = await dispatch(
      syncAddToCart({
        productId: product.id,
        slug: product.slug,
        title: product.title,
        price: product.price,
        image: product.image,
        size,
        color,
        quantity: 1,
      })
    );
    if (syncAddToCart.fulfilled.match(res)) {
      dispatch(showToast({ message: `Added ${product.title} to bag` }));
    } else {
      dispatch(showToast({ message: res.payload || 'Unable to add item to bag', variant: 'error' }));
    }
  };

  const handleToggleWishlist = () => {
    setHeartPopping(true);
    setTimeout(() => setHeartPopping(false), 380);
    dispatch(syncToggleWishlist(product));
    dispatch(
      showToast({
        message: isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist',
      })
    );
  };

  return (
    <>
      <article className="group flex h-full flex-col border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-black hover:shadow-lg">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
          <Link to={detailUrl} className="block h-full w-full">
            <ImageWithFallback
              src={product.image}
              alt={product.title}
              className={`h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.04] ${
                secondaryImage ? 'group-hover:opacity-0' : ''
              }`}
            />
            {secondaryImage && (
              <ImageWithFallback
                src={secondaryImage}
                alt={`${product.title} alternate view`}
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
              />
            )}
          </Link>

          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.badge && <Badge>{product.badge}</Badge>}
            <Badge variant={inStock ? 'default' : 'outline'}>
              {inStock ? 'IN STOCK' : 'OUT OF STOCK'}
            </Badge>
          </div>

          <div className="absolute right-3 top-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className="flex h-8 w-8 items-center justify-center border border-neutral-200 bg-white/95 text-black transition-all duration-200 hover:scale-105 hover:border-black active:scale-95"
            >
              <Heart
                className={`h-4 w-4 transition-colors ${
                  isWishlisted ? 'fill-black text-black' : ''
                } ${heartPopping ? 'animate-cd-heart' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              aria-label={`Quick view ${product.title}`}
              className="flex h-8 w-8 items-center justify-center border border-neutral-200 bg-white/95 text-black opacity-0 transition-all duration-200 hover:scale-105 hover:border-black group-hover:opacity-100 active:scale-95"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                {product.category || 'Studio'}
              </p>
              <span className="text-[10px] uppercase tracking-wider text-neutral-500">
                {product.sizes?.length || 0} Sizes · {product.colors?.length || 0} Colors
              </span>
            </div>
            <Link
              to={detailUrl}
              className="mt-1 block text-sm font-medium text-black transition-colors hover:underline"
            >
              {product.title}
            </Link>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold text-black">
                {priceReady ? formatCurrency(product.price) : 'Price unavailable'}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-xs text-neutral-400 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {product.customizable && (
                <Link
                  to={customizeUrl}
                  className="border border-neutral-300 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-black transition-colors hover:border-black hover:bg-neutral-50"
                >
                  Customize
                </Link>
              )}
              <button
                type="button"
                disabled={!inStock || !priceReady}
                onClick={() => handleQuickAdd()}
                aria-label={`Add ${product.title} to bag`}
                className="flex h-7 w-7 items-center justify-center bg-black text-white transition-transform duration-150 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 active:scale-90"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </article>

      <Modal
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        title={product.title}
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="aspect-[4/5] overflow-hidden border border-neutral-200 bg-neutral-100">
            <ImageWithFallback
              src={product.image}
              alt={product.title}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                {product.category}
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-semibold text-black">
                {priceReady ? formatCurrency(product.price) : 'Price unavailable'}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-xs text-neutral-400 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>
              <p className="line-clamp-3 text-xs leading-relaxed text-neutral-600">
                {product.description}
              </p>
              <p className="text-[11px] text-neutral-600">
                {inStock ? `${product.inventory} in stock` : 'Out of stock'}
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider">Size</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {product.sizes.length ? product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setQvSize(s)}
                      className={`border px-2.5 py-1 text-[11px] ${
                        qvSize === s ? 'border-black bg-black text-white' : 'border-neutral-300'
                      }`}
                    >
                      {s}
                    </button>
                  )) : <span className="text-[11px] text-neutral-500">Not applicable</span>}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider">Color</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {product.colors.length ? product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setQvColor(c)}
                      className={`border px-2.5 py-1 text-[11px] ${
                        qvColor === c ? 'border-black bg-black text-white' : 'border-neutral-300'
                      }`}
                    >
                      {c}
                    </button>
                  )) : <span className="text-[11px] text-neutral-500">Not applicable</span>}
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Button
                size="md"
                className="w-full"
                disabled={!inStock || !priceReady}
                onClick={() => {
                  handleQuickAdd(qvSize, qvColor);
                  setQuickViewOpen(false);
                }}
              >
                {!priceReady ? 'Price Unavailable' : inStock ? 'Add to Bag' : 'Out of Stock'}
              </Button>
              <div className="flex gap-2">
                <Link
                  to={detailUrl}
                  onClick={() => setQuickViewOpen(false)}
                  className="flex-1 border border-neutral-300 py-2 text-center text-[11px] font-medium uppercase tracking-wider hover:border-black"
                >
                  View Details
                </Link>
                {product.customizable && (
                  <Link
                    to={customizeUrl}
                    onClick={() => setQuickViewOpen(false)}
                    className="flex-1 border border-black py-2 text-center text-[11px] font-medium uppercase tracking-wider hover:bg-neutral-100"
                  >
                    Customize
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
