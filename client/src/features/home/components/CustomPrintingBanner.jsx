import { Link } from 'react-router-dom';
import { FileText, Layers, ShieldCheck, ArrowRight } from 'lucide-react';
import Reveal from '../../../components/common/Reveal.jsx';

const CAPABILITIES = [
  {
    icon: FileText,
    title: 'PDF & PNG Support',
    description: 'Print-ready vector PDFs and transparent PNGs.',
  },
  {
    icon: Layers,
    title: 'Exact Placement Control',
    description: 'Choose chest, full front, back, or sleeve zones.',
  },
  {
    icon: ShieldCheck,
    title: 'Original File Preserved',
    description: 'Your uploaded file is never silently replaced.',
  },
];

export default function CustomPrintingBanner() {
  return (
    <section className="relative overflow-hidden border-y border-neutral-900 bg-neutral-950 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-orange-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.25) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-10">
        <Reveal className="lg:col-span-7">
          <div className="space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-400">
              04 // CORE STUDIO CAPABILITY
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Upload Your Own PDF Design. Zero Compromise on Original Artwork.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-neutral-300">
              Whether it is a vector PDF for a team drop or a high-contrast graphic for a single hoodie, our custom printing pipeline keeps your original file intact and linked directly to your order.
            </p>
            <div className="pt-2">
              <Link
                to="/customize"
                className="group inline-flex items-center gap-2.5 bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-black transition-all duration-300 hover:bg-orange-500 hover:text-white active:scale-[0.98]"
              >
                <span>Open Customization Studio</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <Reveal key={cap.title} delay={idx * 90}>
                <div className="group flex items-start gap-3.5 border border-neutral-800 bg-neutral-900/50 p-4 backdrop-blur-xs transition-all duration-300 hover:border-orange-500/70 hover:bg-neutral-900">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-neutral-700 bg-neutral-950 text-orange-400 transition-colors duration-300 group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                      {cap.title}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-400">{cap.description}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
