import { formatCurrency } from '../../../utils/formatCurrency.js';

export function AdminPageHeader({ eyebrow = 'ADMIN MODULE', title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-600">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function AdminCard({ title, subtitle, action, children, className = '' }) {
  return (
    <section
      className={`animate-cd-fade-up rounded-xl border border-slate-200 bg-white shadow-xs ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div>
            {title && <h2 className="text-sm font-semibold text-slate-900">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function AdminStatCard({ label, value, hint, icon: Icon, accent = false }) {
  return (
    <div className="animate-cd-fade-up rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
              accent ? 'bg-orange-500 text-white' : 'bg-orange-50 text-orange-600'
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminStatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();
  let tone = 'bg-slate-100 text-slate-700 border-slate-200';
  if (
    ['active', 'published', 'paid', 'captured', 'confirmed', 'delivered', 'approved', 'resolved'].includes(
      normalized
    )
  ) {
    tone = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (
    ['pending', 'processing', 'in_progress', 'in_production', 'design_review', 'artwork_review', 'printing', 'quality_check', 'ready_to_dispatch', 'shipped', 'dispatched', 'uploaded', 'attached_to_cart', 'ordered'].includes(
      normalized
    )
  ) {
    tone = 'bg-orange-50 text-orange-700 border-orange-200';
  } else if (['cancelled', 'failed', 'rejected', 'disabled', 'archived', 'hidden', 'inactive'].includes(normalized)) {
    tone = 'bg-red-50 text-red-700 border-red-200';
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${tone}`}
    >
      {String(status || 'unknown').replace(/_/g, ' ')}
    </span>
  );
}

export function AdminEmptyState({ icon: Icon, title, description }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
      {Icon && <Icon className="mx-auto h-9 w-9 text-slate-400" />}
      <p className="mt-3 text-sm font-semibold text-slate-800">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">{description}</p>}
    </div>
  );
}

export function AdminSalesChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 text-xs text-slate-500">
        No recorded non-cancelled orders yet. Daily revenue bars appear automatically as real orders are placed.
      </div>
    );
  }

  const maxRev = Math.max(...data.map((d) => Number(d.revenue || 0)), 1);

  return (
    <div className="space-y-3">
      <div className="flex h-56 items-end gap-2 border-b border-slate-200 px-2 pb-2 pt-6">
        {data.map((point) => {
          const pct = Math.max(8, Math.round(((point.revenue || 0) / maxRev) * 100));
          return (
            <div key={point._id} className="group flex flex-1 flex-col items-center gap-1.5">
              <div className="relative flex h-40 w-full items-end justify-center">
                <div
                  style={{ height: `${pct}%` }}
                  title={`${point._id}: ${formatCurrency(point.revenue)} (${point.orders} orders)`}
                  className="w-full max-w-[36px] rounded-t-md bg-orange-500 transition-all duration-300 group-hover:bg-orange-600"
                />
              </div>
              <span className="truncate text-[10px] font-medium text-slate-500">
                {String(point._id).slice(5)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>Showing last {data.length} active sales day(s) from MongoDB Orders</span>
        <span className="font-medium text-slate-700">
          Peak Day: {formatCurrency(maxRev)}
        </span>
      </div>
    </div>
  );
}
