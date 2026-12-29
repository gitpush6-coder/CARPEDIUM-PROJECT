import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductGrid from '../../products/components/ProductGrid.jsx';
import Reveal from '../../../components/common/Reveal.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { normalizeProduct } from '../../../utils/normalizeProduct.js';
import { parseApiError } from '../../../utils/apiError.js';

const FEATURED_IMAGE_OVERRIDES = {
  'catalog-sports-jersey': '/images/featured-custom-polo.webp',
};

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
        setProducts(
          list.map((raw) => {
            const normalized = normalizeProduct(raw);
            const overrideImage = FEATURED_IMAGE_OVERRIDES[normalized.slug];
            return overrideImage
              ? { ...normalized, image: overrideImage, gallery: [overrideImage] }
              : normalized;
          })
        );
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
    <section className="relative border-t border-neutral-200 bg-white">
      <div
        aria-hidden="true"
        className="cd-editorial-dots pointer-events-none absolute inset-x-0 top-0 h-32 opacity-50"
      />
      <div className="relative mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
        <Reveal>
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-neutral-200 pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
                02 // STUDIO ESSENTIALS
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-black sm:text-2xl">
                Featured Studio Products
              </h2>
            </div>
            <Link
              to="/shop"
              className="cd-link-underline group text-xs font-semibold uppercase tracking-[0.14em] text-black hover:text-orange-600"
            >
              <span>Shop All</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>

        {error ? (
          <ApiErrorBanner error={error} onRetry={loadProducts} />
        ) : (
          <Reveal delay={80}>
            <div className="cd-home-stage">
              <ProductGrid
                products={products}
                isLoading={isLoading}
                emptyMessage="No products published yet. Add products from the Admin Dashboard."
              />
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
