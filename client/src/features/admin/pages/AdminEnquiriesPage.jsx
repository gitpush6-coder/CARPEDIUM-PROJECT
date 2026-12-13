import { useState, useEffect, useCallback } from 'react';
import { MessageSquare } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminEmptyState, AdminStatusBadge } from '../components/AdminUI.jsx';
import apiClient from '../../../services/apiClient.js';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/enquiries')
      .then((res) => setEnquiries(res.data.data.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load enquiries'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatus = async (id, status) => {
    try {
      await apiClient.patch(`/admin/enquiries/${id}`, { status });
      setStatusMsg('Enquiry status updated');
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update enquiry');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CUSTOMER INBOX"
        title="Contact Enquiries"
        description="Respond to and track custom print inquiries submitted on /contact."
      />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard title={`Enquiries (${enquiries.length})`}>
        {!enquiries.length ? (
          <AdminEmptyState icon={MessageSquare} title="No Enquiries Yet" description="Messages submitted from the storefront Contact page appear here." />
        ) : (
          <div className="space-y-3">
            {enquiries.map((eq) => (
              <div key={eq._id} className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-slate-200 p-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">{eq.subject}</p>
                    <AdminStatusBadge status={eq.status} />
                  </div>
                  <p className="text-slate-600">{eq.name} ({eq.email}) {eq.phone ? `· ${eq.phone}` : ''}</p>
                  <p className="pt-1 text-slate-700">{eq.message}</p>
                </div>
                <select
                  value={eq.status}
                  onChange={(e) => handleStatus(eq._id, e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs uppercase outline-none focus:border-orange-500"
                >
                  {['new', 'in_progress', 'resolved'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}
