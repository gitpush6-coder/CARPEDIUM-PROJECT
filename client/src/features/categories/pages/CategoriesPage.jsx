import { useState, useEffect, useCallback } from 'react';
import CategoryCard from '../components/CategoryCard.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { parseApiError } from '../../../utils/apiError.js';

export default function CategoriesPage() {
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
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="border-b border-neutral-200 pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
          PRODUCT CATEGORIES
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
          Browse by Category
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600">
          Select a category to explore print-ready garments, studio accessories, and personalized gift blanks.
        </p>
      </div>

      {isLoading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse border border-neutral-200 bg-neutral-100" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8">
          <ApiErrorBanner error={error} onRetry={loadCategories} />
        </div>
      ) : categories.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard
              key={category._id || category.id}
              category={{ ...category, id: category._id || category.id }}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 border border-neutral-200 bg-neutral-50 px-6 py-12 text-center text-sm text-neutral-600">
          No categories available in MongoDB yet.
        </div>
      )}
    </div>
  );
}
