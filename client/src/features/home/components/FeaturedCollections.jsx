import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import CollectionCard from '../../collections/components/CollectionCard.jsx';
import Reveal from '../../../components/common/Reveal.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { parseApiError } from '../../../utils/apiError.js';

export default function FeaturedCollections() {
  const [collections, setCollections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCollections = useCallback(() => {
    setIsLoading(true);
    setError(null);
    catalogService
      .getCollections()
      .then((items) => setCollections(Array.isArray(items) ? items : []))
      .catch((err) => {
        setCollections([]);
        setError(parseApiError(err, 'Unable to load collections.'));
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  return (
    <section className="border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
                CURATED EDITIONS
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-black sm:text-2xl">
                Featured Collections
              </h2>
            </div>
            <Link
              to="/collections"
              className="text-xs font-medium uppercase tracking-[0.14em] text-black underline underline-offset-4 hover:text-neutral-600"
            >
              View All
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {collections.slice(0, 3).map((collection) => (
              <CollectionCard key={collection._id || collection.id} collection={collection} />
            ))}
          </div>
        ) : (
          <div className="border border-neutral-200 bg-neutral-50 px-6 py-10 text-center text-sm text-neutral-600">
            No collections available yet.
          </div>
        )}
      </div>
    </section>
  );
}
