import { useState, useEffect, useCallback } from 'react';
import CollectionCard from '../components/CollectionCard.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { parseApiError } from '../../../utils/apiError.js';

export default function CollectionsPage() {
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
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="border-b border-neutral-200 pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
          CURATED EDITIONS
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
          Studio Collections
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600">
          Architectural garment silhouettes and merch blanks grouped by weight, fit, and custom printing application.
        </p>
      </div>

      {isLoading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse border border-neutral-200 bg-neutral-100" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8">
          <ApiErrorBanner error={error} onRetry={loadCollections} />
        </div>
      ) : collections.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {collections.map((collection) => (
            <CollectionCard key={collection._id || collection.id} collection={collection} />
          ))}
        </div>
      ) : (
        <div className="mt-8 border border-neutral-200 bg-neutral-50 px-6 py-12 text-center text-sm text-neutral-600">
          No collections available in MongoDB yet.
        </div>
      )}
    </div>
  );
}
