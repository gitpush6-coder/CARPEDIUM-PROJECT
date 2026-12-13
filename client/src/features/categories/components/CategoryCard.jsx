import { Link } from 'react-router-dom';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';

export default function CategoryCard({ category }) {
  return (
    <Link
      to={`/shop?category=${encodeURIComponent(category.name)}`}
      className="group block border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-black hover:shadow-md"
    >
      <div className="aspect-square w-full overflow-hidden bg-neutral-100">
        <ImageWithFallback
          src={category.image}
          alt={category.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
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
