import { useState, useEffect, useCallback, useMemo } from 'react';
import { MessageSquare, Mail, Phone, Eye, CheckCircle2, Clock } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminEmptyState,
  AdminStatusBadge,
} from '../components/AdminUI.jsx';
import { AdminDetailModal } from '../components/AdminDrawerModal.jsx';
import apiClient from '../../../services/apiClient.js';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [tab, setTab] = useState('all');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    setIsLoading(true);
    setError('');
    apiClient
      .get('/admin/enquiries')
      .then((res) => setEnquiries(res.data?.data?.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load enquiries'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatus = async (id, status) => {
    setError('');
    try {
      await apiClient.patch(`/admin/enquiries/${id}`, { status });
      setEnquiries((prev) => prev.map((e) => (e._id === id ? { ...e, status } : e)));
      if (selectedEnquiry?._id === id) {
        setSelectedEnquiry((prev) => (prev ? { ...prev, status } : prev));
      }
      setStatusMsg(`Enquiry status updated to ${status.replace(/_/g, ' ')}`);
      window.setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update enquiry');
    }
  };

  const counts = useMemo(() => {
    let fresh = 0;
    let inProgress = 0;
    let resolved = 0;
    for (const eq of enquiries) {
      if (eq.status === 'new') fresh += 1;
      else if (eq.status === 'in_progress') inProgress += 1;
      else if (eq.status === 'resolved') resolved += 1;
    }
    return { total: enquiries.length, fresh, inProgress, resolved };
  }, [enquiries]);

  const visible = enquiries.filter((eq) => tab === 'all' || eq.status === tab);

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="CUSTOMER INBOX"
        title="Contact Enquiries"
        description="Track custom print quotes and customer support messages submitted via /contact."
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
          label="New Enquiries"
          value={counts.fresh}
          hint="Needs initial follow-up"
          icon={MessageSquare}
          accent
        />
        <AdminStatCard
          label="In Progress"
          value={counts.inProgress}
          hint="Active quote or support thread"
          icon={Clock}
        />
        <AdminStatCard
          label="Resolved"
          value={counts.resolved}
          hint={`${counts.total} total recorded`}
          icon={CheckCircle2}
        />
      </div>

      <AdminCard
        title={`Enquiries Inbox (${visible.length})`}
        action={
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `All (${counts.total})` },
              { id: 'new', label: `New (${counts.fresh})` },
              { id: 'in_progress', label: `In Progress (${counts.inProgress})` },
              { id: 'resolved', label: `Resolved (${counts.resolved})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-[#F97316] text-white'
                    : 'border border-[#E5E7EB] bg-white text-[#1F2937] hover:border-[#F97316]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      >
        {isLoading ? (
          <div className="h-28 animate-pulse rounded-lg bg-[#F8F9FC]" />
        ) : !visible.length ? (
          <AdminEmptyState
            icon={MessageSquare}
            title="No Matching Enquiries"
            description="Messages submitted from the storefront Contact page appear here."
          />
        ) : (
          <div className="space-y-3">
            {visible.map((eq) => (
              <article
                key={eq._id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4 text-xs transition-colors hover:border-[#F97316]"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[#1F2937]">{eq.subject}</p>
                    <AdminStatusBadge status={eq.status} />
                  </div>
                  <p className="text-slate-600">
                    <strong className="text-[#1F2937]">{eq.name}</strong> ({eq.email})
                    {eq.phone ? ` · ${eq.phone}` : ''}
                    {eq.createdAt ? ` · ${new Date(eq.createdAt).toLocaleDateString()}` : ''}
                  </p>
                  <p className="line-clamp-2 text-slate-700">{eq.message}</p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={eq.status}
                    onChange={(e) => handleStatus(eq._id, e.target.value)}
                    className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[11px] font-medium uppercase outline-none focus:border-[#F97316]"
                  >
                    {['new', 'in_progress', 'resolved'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setSelectedEnquiry(eq)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-[11px] font-semibold text-[#1F2937] hover:border-[#F97316] hover:text-[#F97316]"
                  >
                    <Eye className="h-3.5 w-3.5" /> Follow Up
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </AdminCard>

      <AdminDetailModal
        isOpen={Boolean(selectedEnquiry)}
        onClose={() => setSelectedEnquiry(null)}
        title={selectedEnquiry?.subject || 'Enquiry Details'}
        subtitle={
          selectedEnquiry?.createdAt
            ? `Submitted on ${new Date(selectedEnquiry.createdAt).toLocaleString()}`
            : ''
        }
        badge={selectedEnquiry && <AdminStatusBadge status={selectedEnquiry.status} />}
      >
        {selectedEnquiry && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FC] p-4 space-y-1.5">
              <p className="font-bold text-[#1F2937]">{selectedEnquiry.name}</p>
              <p className="text-slate-600">{selectedEnquiry.email}</p>
              {selectedEnquiry.phone && <p className="text-slate-600">Phone: {selectedEnquiry.phone}</p>}
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Customer Message
              </p>
              <p className="whitespace-pre-wrap leading-relaxed text-[#1F2937]">
                {selectedEnquiry.message}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-4">
              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${selectedEnquiry.email}?subject=${encodeURIComponent(`Re: ${selectedEnquiry.subject}`)}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-2 font-semibold text-white hover:bg-orange-600"
                >
                  <Mail className="h-3.5 w-3.5" /> Reply via Email
                </a>
                {selectedEnquiry.phone && (
                  <a
                    href={`tel:${selectedEnquiry.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-4 py-2 font-semibold text-[#1F2937] hover:border-[#F97316]"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call Customer
                  </a>
                )}
              </div>

              <select
                value={selectedEnquiry.status}
                onChange={(e) => handleStatus(selectedEnquiry._id, e.target.value)}
                className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold uppercase outline-none focus:border-[#F97316]"
              >
                {['new', 'in_progress', 'resolved'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </AdminDetailModal>
    </div>
  );
}
