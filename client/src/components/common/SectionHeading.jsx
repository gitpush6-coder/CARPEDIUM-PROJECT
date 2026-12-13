import { Link } from 'react-router-dom';

export default function SectionHeading({
  eyebrow,
  title,
  actionLabel,
  actionTo,
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-black sm:text-2xl">
          {title}
        </h2>
      </div>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="text-xs font-medium uppercase tracking-[0.14em] text-black underline underline-offset-4 hover:text-neutral-600"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
