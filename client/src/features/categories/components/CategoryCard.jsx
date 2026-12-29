import { Link } from 'react-router-dom';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';

const CATEGORY_MEDIA_OVERRIDES = {
  clothing: {
    fallbackSrc: '/images/category-clothing.jpg',
    objectPosition: 'object-[center_55%]',
  },
  'custom-tees': {
    src: '/images/custom-tee.webp',
    objectPosition: 'object-center',
  },
  'custom-tee': {
    src: '/images/custom-tee.webp',
    objectPosition: 'object-center',
  },
  'hoodies-sweats': {
    src: '/images/category-hoodies-sweats.webp',
    objectPosition: 'object-center',
  },
  merchandise: {
    src: '/images/category-merchandise.webp',
    objectPosition: 'object-center',
  },
};

export default function CategoryCard({ category }) {
  const normalizedSlug = String(category?.slug || '').trim().toLowerCase();
  const normalizedNameKey = String(category?.name || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/\s+/g, '-');
  const mediaOverride =
    CATEGORY_MEDIA_OVERRIDES[normalizedSlug] ||
    CATEGORY_MEDIA_OVERRIDES[normalizedNameKey];

  const imageSrc =
    mediaOverride?.src || category?.image || mediaOverride?.fallbackSrc || '';
  const objectPositionClass = mediaOverride?.objectPosition || '';

  return (
    <Link
      to={`/shop?category=${encodeURIComponent(category.name)}`}
      className="group block border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-black hover:shadow-md"
    >
      <div className="aspect-square w-full overflow-hidden bg-neutral-100">
        <ImageWithFallback
          src={imageSrc}
          alt={category.name}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05] ${objectPositionClass}`}
        />
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-black">
            {category.name}
          </h3>
          {typeof category.productCount === 'number' && (
            <span className="shrink-0 text-[11px] font-medium text-neutral-500">
              {category.productCount} {category.productCount === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-neutral-600">{category.subtitle}</p>
      </div>
    </Link>
  );
}
