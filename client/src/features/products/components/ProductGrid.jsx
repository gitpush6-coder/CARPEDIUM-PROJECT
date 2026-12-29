import ProductCard from './ProductCard.jsx';
import ProductSkeleton from '../../../components/ui/ProductSkeleton.jsx';
import Reveal from '../../../components/common/Reveal.jsx';

export default function ProductGrid({
  products,
  isLoading = false,
  emptyMessage = 'No products match your filters.',
  productPath = '/product',
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <ProductSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="border border-neutral-200 bg-neutral-50 px-6 py-12 text-center">
        <p className="text-sm text-neutral-600">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, idx) => (
        <Reveal key={product.id} delay={Math.min(idx * 55, 220)}>
          <ProductCard product={product} productPath={productPath} />
        </Reveal>
      ))}
    </div>
  );
}
