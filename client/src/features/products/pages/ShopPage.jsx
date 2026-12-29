import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import SearchBar from '../../../components/common/SearchBar.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import Button from '../../../components/ui/Button.jsx';
import ProductFilters from '../components/ProductFilters.jsx';
import ProductSort from '../components/ProductSort.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import { catalogService, isHiddenCustomerCategory } from '../../../services/catalogService.js';
import { normalizeProduct } from '../../../utils/normalizeProduct.js';
import { parseApiError } from '../../../utils/apiError.js';

export default function ShopPage({
  productPath = '/product',
  pageTitle = 'Shop Studio Blanks',
  eyebrow = 'PRINT-READY APPAREL & ACCESSORIES',
  defaultSort = 'featured',
} = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const rawInitialCategory = searchParams.get('category') || 'All';
  const initialCategory = isHiddenCustomerCategory(rawInitialCategory) ? 'All' : rawInitialCategory;
  const initialCollection = searchParams.get('collection') || '';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCollection, setSelectedCollection] = useState(initialCollection);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [availability, setAvailability] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [sortBy, setSortBy] = useState(defaultSort);
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    const nextCategory = searchParams.get('category') || 'All';
    setSelectedCategory(isHiddenCustomerCategory(nextCategory) ? 'All' : nextCategory);
    setSelectedCollection(searchParams.get('collection') || '');
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    catalogService
      .getCategories()
      .then((items) => setCategories(Array.isArray(items) ? items : []))
      .catch(() => setCategories([]));
  }, []);

  const loadProducts = useCallback(() => {
    setIsLoading(true);
    setError(null);

    const params = { sort: sortBy, maxPrice, page, limit: 12 };
    if (searchQuery.trim()) params.q = searchQuery.trim();
    if (selectedCategory && selectedCategory !== 'All') params.category = selectedCategory;
    if (selectedCollection) params.collection = selectedCollection;
    if (selectedSize) params.size = selectedSize;
    if (selectedColor) params.color = selectedColor;
    if (availability === 'customizable') params.customizable = 'true';
    if (inStockOnly) params.inStock = 'true';

    catalogService
      .getProducts(params)
      .then((data) => {
        setProducts((data?.items || []).map(normalizeProduct));
        setPagination(data?.pagination || { total: 0, page: 1, pages: 0 });
      })
      .catch((err) => {
        setProducts([]);
        setPagination({ total: 0, page: 1, pages: 0 });
        setError(parseApiError(err, 'Unable to load products from server.'));
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [
    searchQuery,
    selectedCategory,
    selectedCollection,
    selectedSize,
    selectedColor,
    availability,
    inStockOnly,
    maxPrice,
    sortBy,
    page,
  ]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedCollection('');
    setSelectedSize('');
    setSelectedColor('');
    setAvailability('all');
    setInStockOnly(false);
    setMaxPrice(10000);
    setSortBy(defaultSort);
    setPage(1);
    setSearchParams({});
  };

  const activeChips = [];
  if (searchQuery.trim()) activeChips.push({ label: `Search: "${searchQuery}"`, clear: () => setSearchQuery('') });
  if (selectedCategory !== 'All') activeChips.push({ label: `Category: ${selectedCategory}`, clear: () => setSelectedCategory('All') });
  if (selectedCollection) activeChips.push({ label: `Collection: ${selectedCollection}`, clear: () => setSelectedCollection('') });
  if (selectedSize) activeChips.push({ label: `Size: ${selectedSize}`, clear: () => setSelectedSize('') });
  if (selectedColor) activeChips.push({ label: `Color: ${selectedColor}`, clear: () => setSelectedColor('') });
  if (availability === 'customizable') activeChips.push({ label: 'Custom Print Ready', clear: () => setAvailability('all') });
  if (inStockOnly) activeChips.push({ label: 'In Stock Only', clear: () => setInStockOnly(false) });

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="border-b border-neutral-200 pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
          {eyebrow}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            {pageTitle}
          </h1>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchBar
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val);
                setPage(1);
              }}
              onClear={() => setSearchQuery('')}
              className="sm:w-64"
            />
            <ProductSort
              value={sortBy}
              onChange={(val) => {
                setSortBy(val);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6">
          <ApiErrorBanner error={error} onRetry={loadProducts} />
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <ProductFilters
            categories={categories.map((c) => ({ ...c, id: c._id || c.id }))}
            selectedCategory={selectedCategory}
            onCategoryChange={(c) => {
              setSelectedCategory(c);
              setPage(1);
            }}
            selectedSize={selectedSize}
            onSizeChange={(s) => {
              setSelectedSize(s);
              setPage(1);
            }}
            selectedColor={selectedColor}
            onColorChange={(c) => {
              setSelectedColor(c);
              setPage(1);
            }}
            availability={availability}
            onAvailabilityChange={(a) => {
              setAvailability(a);
              setPage(1);
            }}
            inStockOnly={inStockOnly}
            onInStockChange={(v) => {
              setInStockOnly(v);
              setPage(1);
            }}
            maxPrice={maxPrice}
            onMaxPriceChange={(p) => {
              setMaxPrice(p);
              setPage(1);
            }}
            onReset={handleReset}
          />
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.12em] text-neutral-500">
              Showing {products.length} of {pagination.total} items
            </p>
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.clear}
                    className="inline-flex items-center gap-1.5 border border-black bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-black hover:bg-neutral-200"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <ProductGrid
            products={products}
            isLoading={isLoading}
            productPath={productPath}
            emptyMessage="No products found in MongoDB matching your filters. Add products from /admin."
          />

          {pagination.pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4 border-t border-neutral-200 pt-6">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs font-medium uppercase tracking-wider text-neutral-700">
                Page {pagination.page} of {pagination.pages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
