import Newsletter from '../../../components/common/Newsletter.jsx';
import Reveal from '../../../components/common/Reveal.jsx';

export default function NewsletterSection() {
  return (
    <section className="relative overflow-hidden border-t border-neutral-200 bg-neutral-50">
      <div
        aria-hidden="true"
        className="cd-editorial-dots pointer-events-none absolute inset-0 opacity-45"
      />
      <Reveal>
        <div className="relative mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-10 lg:py-12">
          <div className="max-w-lg">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
              06 // STUDIO DISPATCH
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-black">
              New Blanks &amp; Custom Drop Updates
            </h2>
            <p className="mt-1.5 text-sm text-neutral-600">
              Receive updates on new heavyweight garment releases and custom printing capabilities.
            </p>
          </div>

          <Newsletter />
        </div>
      </Reveal>
    </section>
  );
}
