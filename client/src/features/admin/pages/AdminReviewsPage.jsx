import { useState, useEffect, useCallback } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminEmptyState, AdminStatusBadge } from '../components/AdminUI.jsx';
import apiClient from '../../../services/apiClient.js';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/reviews')
      .then((res) => setReviews(res.data.data.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load reviews'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatus = async (id, status) => {
    try {
      await apiClient.patch(`/admin/reviews/${id}/status`, { status });
      setStatusMsg('Review status updated');
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update review');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiClient.delete(`/admin/reviews/${id}`);
      setStatusMsg('Review deleted');
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete review');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CUSTOMER FEEDBACK"
        title="Product Reviews"
        description="Moderate product reviews stored in carpe_diem.reviews."
      />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard title={`Customer Reviews (${reviews.length})`}>
        {!reviews.length ? (
          <AdminEmptyState
            icon={Star}
            title="No Reviews Yet"
            description="No product reviews exist in carpe_diem.reviews yet."
          />
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-slate-200 p-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{r.customerName}</span>
                    <span className="text-orange-500 font-bold">{r.rating} / 5 ★</span>
                    <AdminStatusBadge status={r.status} />
                  </div>
                  <p className="text-slate-500">Product: {r.product?.name || '—'}</p>
                  <p className="pt-1 text-slate-700">{r.comment}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={r.status}
                    onChange={(e) => handleStatus(r._id, e.target.value)}
                    className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs uppercase outline-none focus:border-orange-500"
                  >
                    {['pending', 'approved', 'hidden'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => handleDelete(r._id)} className="rounded p-1.5 text-red-600 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}
