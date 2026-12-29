import { useState, useEffect, useCallback, useMemo } from 'react';
import { Star, Trash2, Check, EyeOff, Clock } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminEmptyState,
  AdminStatusBadge,
} from '../components/AdminUI.jsx';
import apiClient from '../../../services/apiClient.js';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [tab, setTab] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    setIsLoading(true);
    setError('');
    apiClient
      .get('/admin/reviews')
      .then((res) => setReviews(res.data?.data?.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load reviews'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatus = async (id, status) => {
    setError('');
    try {
      await apiClient.patch(`/admin/reviews/${id}/status`, { status });
      setReviews((prev) => prev.map((r) => (r._id === id ? { ...r, status } : r)));
      setStatusMsg(`Review marked as ${status}`);
      window.setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update review');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer review permanently?')) return;
    try {
      await apiClient.delete(`/admin/reviews/${id}`);
      setStatusMsg('Review deleted');
      window.setTimeout(() => setStatusMsg(''), 3000);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete review');
    }
  };

  const metrics = useMemo(() => {
    const total = reviews.length;
    const pending = reviews.filter((r) => r.status === 'pending').length;
    const avg = total
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / total).toFixed(1)
      : '0.0';
    return { total, pending, avg };
  }, [reviews]);

  const visible = reviews.filter((r) => tab === 'all' || r.status === tab);

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="CUSTOMER FEEDBACK"
        title="Product Reviews"
        description="Moderate product ratings and customer testimonials in carpe_diem.reviews."
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AdminStatCard
          label="Total Reviews"
          value={metrics.total}
          hint="Submitted by customers"
          icon={Star}
        />
        <AdminStatCard
          label="Average Rating"
          value={`${metrics.avg} / 5`}
          hint="Across recorded reviews"
          icon={Star}
          accent
        />
        <AdminStatCard
          label="Pending Moderation"
          value={metrics.pending}
          hint="Awaiting approval or hide"
          icon={Clock}
        />
      </div>

      <AdminCard
        title={`Reviews Queue (${visible.length})`}
        action={
          <div className="flex gap-1.5">
            {['all', 'pending', 'approved', 'hidden'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  tab === t
                    ? 'bg-[#F97316] text-white'
                    : 'border border-[#E5E7EB] bg-white text-[#1F2937] hover:border-[#F97316]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        }
      >
        {isLoading ? (
          <div className="h-28 animate-pulse rounded-lg bg-[#F8F9FC]" />
        ) : !visible.length ? (
          <AdminEmptyState
            icon={Star}
            title="No Reviews in This Filter"
            description="No product reviews exist in carpe_diem.reviews for this state yet."
          />
        ) : (
          <div className="space-y-3">
            {visible.map((r) => (
              <article
                key={r._id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4 text-xs transition-colors hover:border-[#F97316]"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-bold text-[#1F2937]">{r.customerName}</span>
                    <span className="font-semibold text-[#F97316]">
                      {'★'.repeat(Math.max(1, Math.min(5, Number(r.rating || 5))))} ({r.rating}/5)
                    </span>
                    <AdminStatusBadge status={r.status} />
                  </div>
                  <p className="text-slate-500">
                    Product: <strong className="text-[#1F2937]">{r.product?.name || '—'}</strong>
                    {r.user?.email ? ` · ${r.user.email}` : ''}
                  </p>
                  <p className="pt-1 text-slate-700">{r.comment}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {r.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(r._id, 'approved')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                  )}
                  {r.status !== 'hidden' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(r._id, 'hidden')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-amber-400 hover:text-amber-700"
                    >
                      <EyeOff className="h-3.5 w-3.5" /> Reject
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(r._id)}
                    aria-label="Delete review"
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}
