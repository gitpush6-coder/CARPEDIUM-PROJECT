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
    <section className="relative overflow-hidden border-y border-neutral-200 bg-neutral-950 text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-10">
        <Reveal className="lg:col-span-7">
          <div className="space-y-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-400">
              CORE STUDIO CAPABILITY
            </p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Upload Your Own PDF Design. Zero Compromise on Original Artwork.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-neutral-300">
              Whether it is a vector PDF for a team drop or a high-contrast graphic for a single hoodie, our custom printing pipeline keeps your original file intact and linked directly to your order.
            </p>
            <div className="pt-2">
              <Link
                to="/customize"
                className="group inline-flex items-center gap-2 border border-white bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-black transition-all duration-200 hover:bg-neutral-200 active:scale-[0.98]"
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
                <div className="group flex items-start gap-3 border border-neutral-800 p-4 transition-all duration-300 hover:border-neutral-500 hover:bg-neutral-900/70">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-white transition-transform duration-300 group-hover:scale-110" />
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider">{cap.title}</h3>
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
