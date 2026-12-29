import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Download,
  FileImage,
  FileText,
  Search,
  CheckCircle2,
  Package,
  Clock,
  Eye,
} from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminEmptyState,
  AdminStatusBadge,
} from '../components/AdminUI.jsx';
import { AdminDetailModal } from '../components/AdminDrawerModal.jsx';
import apiClient from '../../../services/apiClient.js';
import { appConfig } from '../../../config/env.js';

const DESIGN_STATUSES = ['uploaded', 'attached_to_cart', 'ordered', 'approved', 'rejected', 'archived'];

export default function AdminDesignsPage() {
  const [designs, setDesigns] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [previewDesign, setPreviewDesign] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    setIsLoading(true);
    setError('');
    apiClient
      .get('/admin/designs')
      .then((res) => setDesigns(res.data?.data?.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load customer designs'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      const res = await apiClient.patch(`/admin/designs/${id}/status`, { status });
      const updatedStatus = res.data.data.design.status;
      setDesigns((prev) => prev.map((d) => (d._id === id ? { ...d, status: updatedStatus } : d)));
      if (previewDesign?._id === id) {
        setPreviewDesign((prev) => (prev ? { ...prev, status: updatedStatus } : prev));
      }
      setStatusMsg('Design review status updated in MongoDB Atlas');
      window.setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update design status');
    }
  };

  const counts = useMemo(() => {
    let ordered = 0;
    let approved = 0;
    let pending = 0;
    for (const d of designs) {
      if (d.status === 'ordered') ordered += 1;
      else if (d.status === 'approved') approved += 1;
      else if (d.status === 'uploaded' || d.status === 'attached_to_cart') pending += 1;
    }
    return { total: designs.length, ordered, approved, pending };
  }, [designs]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return designs.filter((d) => {
      if (
        q &&
        !d.originalFilename?.toLowerCase().includes(q) &&
        !d.user?.email?.toLowerCase().includes(q) &&
        !d.order?.orderNumber?.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      return true;
    });
  }, [designs, search, statusFilter]);

  const isPreviewableImage = (mime) => String(mime || '').startsWith('image/');

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="PRINT STUDIO ARTWORK"
        title="Customer Designs & PDFs"
        description="Visual gallery of customer-uploaded artwork with print specs, order links, and original downloads."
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

      {/* Design Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Total Artwork Files"
          value={counts.total}
          hint="Preserved unaltered originals"
          icon={FileImage}
          accent
        />
        <AdminStatCard
          label="Pending Review"
          value={counts.pending}
          hint="Uploaded or in cart"
          icon={Clock}
        />
        <AdminStatCard
          label="Linked to Orders"
          value={counts.ordered}
          hint="Ready for print production"
          icon={Package}
        />
        <AdminStatCard
          label="Print Approved"
          value={counts.approved}
          hint="Approved for press"
          icon={CheckCircle2}
        />
      </div>

      {/* Gallery Filter Bar + Visual Grid */}
      <AdminCard
        title={`Artwork Gallery (${visible.length})`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filename, customer or order..."
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FC] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#F97316] focus:bg-white"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter designs by status"
              className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs uppercase outline-none focus:border-[#F97316]"
            >
              <option value="all">All Statuses</option>
              {DESIGN_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-xl bg-[#F8F9FC]" />
            ))}
          </div>
        ) : !visible.length ? (
          <AdminEmptyState
            icon={FileImage}
            title="No Matching Artwork"
            description="Original PDF and image uploads from Customize Studio will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((design) => {
              const downloadHref = `${appConfig.apiBaseUrl}/admin/designs/${design._id}/download`;
              const canPreviewImg = isPreviewableImage(design.mimeType);
              return (
                <article
                  key={design._id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-all hover:border-[#F97316] hover:shadow-md"
                >
                  <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-b border-[#E5E7EB] bg-[#F8F9FC]">
                    {canPreviewImg ? (
                      <img
                        src={downloadHref}
                        alt={design.originalFilename}
                        className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-center text-slate-500">
                        <FileText className="h-10 w-10 text-[#F97316]" />
                        <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1F2937] border border-[#E5E7EB]">
                          Vector PDF Document
                        </span>
                      </div>
                    )}
                    <div className="absolute left-3 top-3">
                      <AdminStatusBadge status={design.status} />
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewDesign(design)}
                      aria-label={`Inspect ${design.originalFilename}`}
                      className="absolute right-3 top-3 rounded-lg border border-[#E5E7EB] bg-white/95 p-1.5 text-[#1F2937] shadow-xs hover:border-[#F97316] hover:text-[#F97316]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-3 p-4 text-xs">
                    <div className="space-y-1.5">
                      <p className="truncate text-sm font-bold text-[#1F2937]">
                        {design.originalFilename}
                      </p>
                      <p className="text-slate-600">
                        {design.placement} · {design.printMethod} · {(design.fileSize / 1024).toFixed(1)} KB
                      </p>
                      <p className="truncate text-slate-500">
                        Customer: <strong className="text-[#1F2937]">{design.user?.email || 'Guest'}</strong>
                      </p>
                      {design.order?.orderNumber && (
                        <p className="text-[11px] font-semibold text-[#F97316]">
                          Order #{design.order.orderNumber} ({design.order.orderStatus})
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3">
                      <select
                        value={design.status}
                        onChange={(e) => handleStatusChange(design._id, e.target.value)}
                        className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[11px] font-medium uppercase outline-none focus:border-[#F97316]"
                      >
                        {DESIGN_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <a
                        href={downloadHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-orange-600"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </AdminCard>

      <AdminDetailModal
        isOpen={Boolean(previewDesign)}
        onClose={() => setPreviewDesign(null)}
        title={previewDesign?.originalFilename || 'Design Preview'}
        subtitle={previewDesign ? `${previewDesign.mimeType} · ${previewDesign.placement}` : ''}
        badge={previewDesign && <AdminStatusBadge status={previewDesign.status} />}
      >
        {previewDesign && (
          <div className="space-y-4 text-xs">
            <div className="flex min-h-64 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F8F9FC] p-4">
              {isPreviewableImage(previewDesign.mimeType) ? (
                <img
                  src={`${appConfig.apiBaseUrl}/admin/designs/${previewDesign._id}/download`}
                  alt={previewDesign.originalFilename}
                  className="max-h-96 object-contain"
                />
              ) : (
                <div className="text-center text-slate-600">
                  <FileText className="mx-auto h-12 w-12 text-[#F97316]" />
                  <p className="mt-2 font-semibold text-[#1F2937]">{previewDesign.originalFilename}</p>
                  <p className="mt-1">PDF document stored unaltered for print production.</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5E7EB] bg-[#F8F9FC] p-4 sm:grid-cols-2">
              <p>
                <span className="font-semibold text-[#1F2937]">Customer:</span>{' '}
                {previewDesign.user?.name || 'Guest'} ({previewDesign.user?.email || '—'})
              </p>
              <p>
                <span className="font-semibold text-[#1F2937]">Storage Provider:</span>{' '}
                {previewDesign.storageProvider || 'local-private'}
              </p>
              <p>
                <span className="font-semibold text-[#1F2937]">Print Method:</span>{' '}
                {previewDesign.printMethod}
              </p>
              <p>
                <span className="font-semibold text-[#1F2937]">Related Order:</span>{' '}
                {previewDesign.order?.orderNumber || 'Not ordered yet'}
              </p>
              <p className="font-mono text-[11px] text-slate-500 sm:col-span-2">
                SHA-256: {previewDesign.sha256}
              </p>
            </div>
          </div>
        )}
      </AdminDetailModal>
    </div>
  );
}
