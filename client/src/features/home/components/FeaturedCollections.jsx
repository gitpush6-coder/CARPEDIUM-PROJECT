import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import CollectionCard from '../../collections/components/CollectionCard.jsx';
import ProductCard from '../../products/components/ProductCard.jsx';
import Reveal from '../../../components/common/Reveal.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { normalizeProduct } from '../../../utils/normalizeProduct.js';
import { parseApiError } from '../../../utils/apiError.js';

function CollectionProductShelf({ collection, products, index }) {
  const railRef = useRef(null);
  const slug = collection.slug || collection.name;
  const shopUrl = `/shop?collection=${encodeURIComponent(slug)}`;

  const scrollRail = (direction) => {
    const el = railRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <div className="border-t border-neutral-200 pt-7 first:border-t-0 first:pt-0">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-600">
              {String(index + 1).padStart(2, '0')} // COLLECTION
            </span>
            <span className="border border-neutral-300 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-700">
              {products.length} {products.length === 1 ? 'Product' : 'Products'}
            </span>
          </div>
          <h3 className="mt-1 text-lg font-bold tracking-tight text-black sm:text-xl">
            {collection.name}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label={`Scroll ${collection.name} products left`}
              className="flex h-8 w-8 items-center justify-center border border-neutral-300 bg-white text-black transition-colors hover:border-black hover:bg-black hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label={`Scroll ${collection.name} products right`}
              className="flex h-8 w-8 items-center justify-center border border-neutral-300 bg-white text-black transition-colors hover:border-black hover:bg-black hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <Link
            to={shopUrl}
            className="inline-flex items-center gap-1.5 border border-black bg-white px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-black transition-colors hover:bg-black hover:text-white"
          >
            <span>Explore Collection</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[72vw] shrink-0 snap-start sm:w-[250px] md:w-[260px] lg:w-[268px]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FeaturedCollections() {
  const [collections, setCollections] = useState([]);
  const [collectionProducts, setCollectionProducts] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCollections = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await catalogService.getCollections();
      const visibleCollections = Array.isArray(items) ? items.slice(0, 3) : [];
      setCollections(visibleCollections);

      const productEntries = await Promise.all(
        visibleCollections.map(async (col) => {
          const slug = col.slug || col.name;
          const res = await catalogService.getProducts({ collection: slug, limit: 7 });
          const rawItems = Array.isArray(res?.items) ? res.items : [];
          return [slug, rawItems.map(normalizeProduct)];
        })
      );
      setCollectionProducts(Object.fromEntries(productEntries));
    } catch (err) {
      setCollections([]);
      setCollectionProducts({});
      setError(parseApiError(err, 'Unable to load collections.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  return (
    <section className="border-t border-neutral-200 bg-neutral-50/60">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
        <Reveal>
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-neutral-200 pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
                03 // CURATED EDITIONS
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-black sm:text-2xl">
                Featured Collections
              </h2>
            </div>
            <Link
              to="/collections"
              className="cd-link-underline group text-xs font-semibold uppercase tracking-[0.14em] text-black hover:text-orange-600"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse border border-neutral-200 bg-neutral-100" />
            ))}
          </div>
        ) : error ? (
          <ApiErrorBanner error={error} onRetry={loadCollections} />
        ) : collections.length > 0 ? (
          <div className="space-y-10">
            <div className="cd-home-stage grid grid-cols-1 gap-6 md:grid-cols-3">
              {collections.map((collection, idx) => (
                <Reveal key={collection._id || collection.id} delay={idx * 80}>
                  <CollectionCard collection={collection} />
                </Reveal>
              ))}
            </div>

            <div className="space-y-8">
              {collections.map((collection, idx) => {
                const slug = collection.slug || collection.name;
                const items = collectionProducts[slug] || [];
                if (items.length === 0) return null;
                return (
                  <Reveal key={`shelf-${collection._id || slug}`} delay={idx * 60}>
                    <CollectionProductShelf
                      collection={collection}
                      products={items}
                      index={idx}
                    />
                  </Reveal>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="border border-neutral-200 bg-white px-6 py-10 text-center text-sm text-neutral-600">
            No collections available yet.
          </div>
        )}
      </div>
    </section>
  );
}
