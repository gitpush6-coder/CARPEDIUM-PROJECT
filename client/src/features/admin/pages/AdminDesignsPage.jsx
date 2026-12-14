import { useState, useEffect, useCallback } from 'react';
import { Download, FileImage } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminEmptyState, AdminStatusBadge } from '../components/AdminUI.jsx';
import apiClient from '../../../services/apiClient.js';
import { appConfig } from '../../../config/env.js';

const DESIGN_STATUSES = ['uploaded', 'attached_to_cart', 'ordered', 'approved', 'rejected', 'archived'];

export default function AdminDesignsPage() {
  const [designs, setDesigns] = useState([]);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const load = useCallback(() => {
    apiClient
      .get('/admin/designs')
      .then((res) => setDesigns(res.data.data.items || []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load customer designs'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      const res = await apiClient.patch(`/admin/designs/${id}/status`, { status });
      setDesigns((prev) => prev.map((d) => (d._id === id ? { ...d, status: res.data.data.design.status } : d)));
      setStatusMsg('Design review status updated');
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update design status');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="PRINT STUDIO ARTWORK"
        title="Customer Designs &amp; PDFs"
        description="Inspect uploaded original customer PDFs and graphics, approve print artwork, and download unaltered originals."
      />

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <AdminCard title={`Uploaded Artwork Files (${designs.length})`}>
        {!designs.length ? (
          <AdminEmptyState icon={FileImage} title="No Artwork Uploaded" description="Original PDF and image uploads from Customize Studio will appear here." />
        ) : (
          <div className="space-y-3">
            {designs.map((design) => (
              <div key={design._id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 p-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">{design.originalFilename}</p>
                    <AdminStatusBadge status={design.status} />
                  </div>
                  <p className="text-slate-600">
                    {design.mimeType} · {(design.fileSize / 1024).toFixed(1)} KB · Placement: {design.placement} · Print: {design.printMethod}
                  </p>
                  <p className="font-mono text-[11px] text-slate-400">
                    SHA-256: {design.sha256} · Customer: {design.user?.email || 'Guest'}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <select
                    value={design.status}
                    onChange={(e) => handleStatusChange(design._id, e.target.value)}
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs uppercase outline-none focus:border-orange-500"
                  >
                    {DESIGN_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <a
                    href={`${appConfig.apiBaseUrl}/admin/designs/${design._id}/download`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-600"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Original</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
  );
}
