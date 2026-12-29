import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus, ShoppingBag, Trash2, Package } from 'lucide-react';
import Button from '../../../components/ui/Button.jsx';
import CustomizedProductPreview from '../../customization/components/CustomizedProductPreview.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import {
  selectCartItems,
  selectCartSubtotal,
  selectCartSummary,
  fetchCart,
  syncUpdateCartQuantity,
  syncRemoveCartItem,
  syncClearCart,
  syncApplyCartCoupon,
  syncRemoveCartCoupon,
} from '../../../store/slices/cartSlice.js';
import { showToast } from '../../../store/slices/uiSlice.js';
import { formatCurrency } from '../../../utils/formatCurrency.js';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const serverSummary = useSelector(selectCartSummary);
  const appliedCoupon = useSelector((state) => state.cart.couponCode);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [couponInput, setCouponInput] = useState(appliedCoupon || '');
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    if (appliedCoupon) setCouponInput(appliedCoupon);
  }, [appliedCoupon]);

  if (!items.length) {
    return (
      <div className="px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Bag is Empty"
          description={
            isAuthenticated
              ? 'Explore our heavyweight blanks or upload your own PDF design in the customization studio.'
              : 'Sign in to load your saved shopping bag, or explore our heavyweight blanks and customization studio.'
          }
          actionLabel={isAuthenticated ? 'Shop Products' : 'Sign In to View Saved Bag'}
          actionTo={isAuthenticated ? '/shop' : '/login?redirect=/cart'}
          secondaryLabel={isAuthenticated ? 'Customize Design' : 'Shop Products'}
          secondaryTo={isAuthenticated ? '/customize' : '/shop'}
        />
        <div className="mt-4 flex justify-center">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 border border-black px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-black transition-colors hover:bg-black hover:text-white"
          >
            <Package className="h-4 w-4" />
            <span>My Orders</span>
          </Link>
        </div>
      </div>
    );
  }

  const couponDiscount = serverSummary?.discount ?? 0;
  const shippingEstimate = serverSummary?.shipping ?? (subtotal - couponDiscount >= 2500 ? 0 : 99);
  const taxEstimate = serverSummary?.tax ?? Math.round(Math.max(0, subtotal - couponDiscount) * 0.12);
  const finalEstimate = serverSummary?.total ?? (Math.max(0, subtotal - couponDiscount) + shippingEstimate + taxEstimate);

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear all items from your shopping bag?')) {
      const res = await dispatch(syncClearCart());
      if (syncClearCart.fulfilled.match(res)) {
        setCouponInput('');
        dispatch(showToast({ message: 'Shopping bag cleared' }));
      }
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    if (!couponInput.trim()) return;
    const res = await dispatch(syncApplyCartCoupon(couponInput.trim()));
    if (syncApplyCartCoupon.fulfilled.match(res)) {
      dispatch(showToast({ message: `Coupon ${res.payload.couponCode} applied` }));
    } else {
      setCouponError(res.payload || 'Unable to validate coupon');
    }
  };

  const handleRemoveCoupon = async () => {
    setCouponError('');
    const res = await dispatch(syncRemoveCartCoupon());
    if (syncRemoveCartCoupon.fulfilled.match(res)) {
      setCouponInput('');
      dispatch(showToast({ message: 'Coupon removed' }));
    }
  };

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      dispatch(
        showToast({ message: 'Please sign in or register to proceed to checkout.' })
      );
      navigate('/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="flex items-end justify-between border-b border-neutral-200 pb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
            SHOPPING BAG
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            Your Bag ({items.length})
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 border border-black px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-black transition-colors hover:bg-black hover:text-white"
          >
            <Package className="h-3.5 w-3.5" />
            <span>My Orders</span>
          </Link>
          <button
            type="button"
            onClick={handleClearCart}
            className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-600 underline underline-offset-4 hover:text-black"
          >
            Clear Bag
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.key}
              className="flex flex-col gap-4 border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <Link
                  to={`${item.slug?.startsWith('catalog-') ? '/catalog' : '/product'}/${item.slug}`}
                  className="h-24 w-20 shrink-0 overflow-hidden border border-neutral-200 bg-neutral-100"
                >
                  <CustomizedProductPreview
                    productImage={item.image}
                    productGallery={item.gallery}
                    productTitle={item.title}
                    productSlug={item.slug}
                    color={item.color}
                    placement={item.customization?.placement}
                    printableArea={item.customization?.printableArea}
                    elements={item.customization?.elements || []}
                    designId={item.customization?.designId}
                    className="relative h-full w-full overflow-hidden bg-neutral-50"
                  />
                </Link>
                <div>
                  <Link
                    to={`${item.slug?.startsWith('catalog-') ? '/catalog' : '/product'}/${item.slug}`}
                    className="text-sm font-semibold text-black hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-1 text-xs text-neutral-600">
                    Size: {item.size === 'N/A' ? 'Not applicable' : item.size} · Color: {item.color === 'N/A' ? 'Not applicable' : item.color}
                  </p>
                  {item.customization && (
                    <div className="mt-1 space-y-0.5 text-xs">
                      <p className="font-medium text-black">
                        Custom Design: {item.customization.fileName || 'Custom Studio Artwork'} ({item.customization.placement} ·{' '}
                        {item.customization.printMethod})
                      </p>
                      {Array.isArray(item.customization.elements) && item.customization.elements.length > 0 && (
                        <p className="text-neutral-600">
                          {item.customization.elements.length} layer{item.customization.elements.length > 1 ? 's' : ''}
                          {item.customization.elements.some((el) => el.type === 'text' && el.text)
                            ? ` · Text: "${item.customization.elements
                                .filter((el) => el.type === 'text' && el.text)
                                .map((el) => el.text)
                                .join(', ')}"`
                            : ''}
                        </p>
                      )}
                      <Link
                        to={`/customize?product=${encodeURIComponent(item.slug)}&size=${encodeURIComponent(item.size || '')}&color=${encodeURIComponent(item.color || '')}&returnTo=${encodeURIComponent(`${item.slug?.startsWith('catalog-') ? '/catalog' : '/product'}/${item.slug}`)}`}
                        className="inline-block text-[11px] text-neutral-600 underline underline-offset-2 hover:text-black"
                      >
                        Edit Customization
                      </Link>
                    </div>
                  )}
                  <p className="mt-1.5 text-sm font-semibold text-black">
                    {formatCurrency(item.price)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center border border-neutral-300">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        syncUpdateCartQuantity({
                          key: item.key,
                          serverItemId: item.serverItemId,
                          quantity: item.quantity - 1,
                        })
                      )
                    }
                    aria-label="Decrease quantity"
                    className="p-2 text-black hover:bg-neutral-100"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-xs font-medium">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        syncUpdateCartQuantity({
                          key: item.key,
                          serverItemId: item.serverItemId,
                          quantity: item.quantity + 1,
                        })
                      )
                    }
                    aria-label="Increase quantity"
                    className="p-2 text-black hover:bg-neutral-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    dispatch(syncRemoveCartItem({ key: item.key, serverItemId: item.serverItemId }))
                  }
                  aria-label="Remove item"
                  className="p-2 text-neutral-500 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 border border-neutral-200 bg-neutral-50 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
              Order Summary
            </h2>

            <form onSubmit={handleApplyCoupon} className="mt-4 flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                className="flex-1 border border-neutral-300 bg-white px-3 py-2 text-xs uppercase text-black outline-none focus:border-black"
              />
              <Button type="submit" variant="secondary" size="sm">
                Apply
              </Button>
            </form>
            {couponError && <p className="mt-1.5 text-xs text-red-600">{couponError}</p>}

            <div className="mt-5 space-y-2.5 border-y border-neutral-200 py-4 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-medium text-black">{formatCurrency(subtotal)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between text-neutral-700">
                  <span>
                    Discount ({appliedCoupon}){' '}
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="ml-1 text-[11px] underline hover:text-black"
                    >
                      Remove
                    </button>
                  </span>
                  <span>-{formatCurrency(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                <span>{shippingEstimate === 0 ? 'Free' : formatCurrency(shippingEstimate)}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Estimated Tax (12%)</span>
                <span>{formatCurrency(taxEstimate)}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between text-base font-semibold text-black">
              <span>Estimated Total</span>
              <span>{formatCurrency(finalEstimate)}</span>
            </div>

            <Button size="lg" className="mt-6 w-full" onClick={handleProceedToCheckout}>
              {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
            </Button>

            {!isAuthenticated && (
              <p className="mt-3 text-[11px] leading-relaxed text-neutral-500">
                Guest shopping is enabled. You will be asked to sign in or register before checkout—your bag items and designs are preserved.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
