import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ProductGrid from '../../products/components/ProductGrid.jsx';
import Reveal from '../../../components/common/Reveal.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { normalizeProduct } from '../../../utils/normalizeProduct.js';
import { parseApiError } from '../../../utils/apiError.js';

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProducts = useCallback(() => {
    setIsLoading(true);
    setError(null);
    catalogService
      .getProducts({ limit: 4 })
      .then((data) => {
        const list = Array.isArray(data?.items) ? data.items : [];
        setProducts(list.map(normalizeProduct));
      })
      .catch((err) => {
        setProducts([]);
        setError(parseApiError(err, 'Unable to load featured products.'));
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <section className="border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
                READY TO CUSTOMIZE
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-black sm:text-2xl">
                Featured Studio Products
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-medium uppercase tracking-[0.14em] text-black underline underline-offset-4 hover:text-neutral-600"
            >
              Shop All
            </Link>
          </div>
        </Reveal>

        {error ? (
          <ApiErrorBanner error={error} onRetry={loadProducts} />
        ) : (
          <ProductGrid
            products={products}
            isLoading={isLoading}
            emptyMessage="No products published yet. Add products from the Admin Dashboard."
          />
        )}
      </div>
    </section>
  );
}
