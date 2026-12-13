import { Link } from 'react-router-dom';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  secondaryLabel,
  secondaryTo,
}) {
  return (
    <div className="mx-auto max-w-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
      {Icon && <Icon className="mx-auto h-10 w-10 text-neutral-400" />}
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-black">{title}</h1>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">{description}</p>
      )}
      {(actionLabel || secondaryLabel) && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {actionLabel && actionTo && (
            <Link
              to={actionTo}
              className="bg-black px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-neutral-800"
            >
              {actionLabel}
            </Link>
          )}
          {secondaryLabel && secondaryTo && (
            <Link
              to={secondaryTo}
              className="border border-black px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-black hover:bg-neutral-100"
            >
              {secondaryLabel}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
