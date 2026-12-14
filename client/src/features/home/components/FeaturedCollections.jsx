import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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
          <div className="cd-home-stage grid grid-cols-1 gap-6 md:grid-cols-3">
            {collections.slice(0, 3).map((collection, idx) => (
              <Reveal key={collection._id || collection.id} delay={idx * 80}>
                <CollectionCard collection={collection} />
              </Reveal>
            ))}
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
