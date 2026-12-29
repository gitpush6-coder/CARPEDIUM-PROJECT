import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Reusable right-side slide-over drawer for non-Products Admin modules
 * (Categories, Collections, Brands, Coupons, Customers, etc.).
 * Does not touch or replace ProductEditorDrawer.
 */
export function AdminSlideDrawer({ isOpen, title, eyebrow, onClose, footer, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#080D1B]/50 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 flex h-full w-full ${maxWidth} flex-col border-l border-[#E5E7EB] bg-white shadow-2xl`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-white px-6 py-4">
          <div>
            {eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F97316]">
                {eyebrow}
              </p>
            )}
            <h2 className="mt-0.5 text-lg font-bold text-[#1F2937]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#1F2937]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#F8F9FC] p-6">{children}</div>

        {footer && (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-[#E5E7EB] bg-white px-6 py-4">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}

/**
 * Reusable centered detail modal for Admin inspection views (Orders, Designs, Enquiries).
 */
export function AdminDetailModal({ isOpen, title, subtitle, badge, onClose, maxWidth = 'max-w-3xl', children }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#080D1B]/55 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E5E7EB] bg-white px-6 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div>
              <h2 className="text-base font-bold text-[#1F2937]">{title}</h2>
              {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
            </div>
            {badge}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#1F2937]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
