import { useState } from 'react';
import { Download } from 'lucide-react';
import apiClient from '../../../services/apiClient.js';

export default function DesignDownloadButton({
  designId,
  filename = 'custom-design',
  admin = false,
}) {
  const [downloading, setDownloading] = useState(false);
  if (!designId) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const endpoint = admin
        ? `/admin/designs/${designId}/download`
        : `/designs/${designId}/file`;
      const response = await apiClient.get(endpoint, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={downloading}
      className="inline-flex items-center gap-1 text-[11px] underline underline-offset-2 disabled:opacity-50"
    >
      <Download className="h-3 w-3" />
      {downloading ? 'Preparing…' : 'Download original'}
    </button>
  );
}
