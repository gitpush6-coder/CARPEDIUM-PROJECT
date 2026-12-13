import Newsletter from '../../../components/common/Newsletter.jsx';
import Reveal from '../../../components/common/Reveal.jsx';

export default function NewsletterSection() {
  return (
    <section className="border-t border-neutral-200 bg-neutral-50">
      <Reveal>
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-10">
        <div className="max-w-lg">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
            STUDIO DISPATCH
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-black">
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
