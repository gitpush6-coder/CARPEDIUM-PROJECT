import { useDispatch, useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import ProductGrid from '../../products/components/ProductGrid.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { selectWishlistItems, syncClearWishlist } from '../../../store/slices/wishlistSlice.js';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectWishlistItems);

  if (!items.length) {
    return (
      <div className="px-4 py-16">
        <EmptyState
          icon={Heart}
          title="Your Wishlist is Empty"
          description="Save studio garments and custom printing blanks to revisit them later."
          actionLabel="Browse Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mb-8 flex items-end justify-between border-b border-neutral-200 pb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
            SAVED ITEMS
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            Wishlist ({items.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => dispatch(syncClearWishlist())}
          className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-600 underline underline-offset-4 hover:text-black"
        >
          Clear Wishlist
        </button>
      </div>

      <ProductGrid products={items} />
    </div>
  );
}
