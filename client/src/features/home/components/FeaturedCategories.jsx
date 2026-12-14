import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CategoryCard from '../../categories/components/CategoryCard.jsx';
import Reveal from '../../../components/common/Reveal.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { parseApiError } from '../../../utils/apiError.js';

export default function FeaturedCategories() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCategories = useCallback(() => {
    setIsLoading(true);
    setError(null);
    catalogService
      .getCategories()
      .then((items) => setCategories(Array.isArray(items) ? items : []))
      .catch((err) => {
        setCategories([]);
        setError(parseApiError(err, 'Unable to load categories.'));
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <Reveal>
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
              01 // CURATED BLANKS
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-black sm:text-2xl">
              Featured Categories
            </h2>
          </div>
          <Link
            to="/categories"
            className="cd-link-underline group text-xs font-semibold uppercase tracking-[0.14em] text-black hover:text-orange-600"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </Reveal>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse border border-neutral-200 bg-neutral-100" />
          ))}
        </div>
      ) : error ? (
        <ApiErrorBanner error={error} onRetry={loadCategories} />
      ) : categories.length > 0 ? (
        <div className="cd-home-stage grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          {categories.slice(0, 4).map((category, idx) => (
            <Reveal key={category._id || category.id} delay={idx * 75}>
              <CategoryCard
                category={{ ...category, id: category._id || category.id }}
              />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="border border-neutral-200 bg-neutral-50 px-6 py-10 text-center text-sm text-neutral-600">
          No categories published yet. Add categories in the Admin Dashboard.
        </div>
      )}
    </section>
  );
}
