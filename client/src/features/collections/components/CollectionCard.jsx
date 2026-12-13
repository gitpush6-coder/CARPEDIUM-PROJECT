import { Link } from 'react-router-dom';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';

export default function CollectionCard({ collection }) {
  const count =
    typeof collection.productCount === 'number'
      ? collection.productCount
      : typeof collection.itemCount === 'number'
        ? collection.itemCount
        : null;

  return (
    <article className="group flex flex-col border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-black hover:shadow-md">
      <Link
        to={`/shop?collection=${encodeURIComponent(collection.slug || collection.name)}`}
        className="aspect-[4/3] w-full overflow-hidden bg-neutral-100"
      >
        <ImageWithFallback
          src={collection.image || '/images/product-tee-black.svg'}
          alt={collection.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {count !== null && (
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-500">
              {count} {count === 1 ? 'Product' : 'Products'}
            </p>
          )}
          <h3 className="mt-1 text-lg font-semibold text-black">{collection.name}</h3>
          {collection.description && (
            <p className="mt-2 text-sm text-neutral-600">{collection.description}</p>
          )}
        </div>
        <div className="mt-5">
          <Link
            to={`/shop?collection=${encodeURIComponent(collection.slug || collection.name)}`}
            className="inline-block border border-black px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-black transition-colors hover:bg-black hover:text-white"
          >
            Explore Collection
          </Link>
        </div>
      </div>
    </article>
  );
}
