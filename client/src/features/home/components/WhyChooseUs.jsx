import { Sparkles, Printer, PackageCheck, Repeat } from 'lucide-react';
import Reveal from '../../../components/common/Reveal.jsx';

const PILLARS = [
  {
    code: '01',
    icon: Printer,
    title: 'Precision Print Calibration',
    description: 'Calibrated DTF and screen transfer profiles for sharp typography and deep blacks.',
  },
  {
    code: '02',
    icon: Sparkles,
    title: 'Luxury Streetwear Blanks',
    description: 'Pre-shrunk, combed heavyweight cotton garments built to hold boxy structure.',
  },
  {
    code: '03',
    icon: PackageCheck,
    title: 'Design-to-Order Traceability',
    description: 'Every custom garment is matched to the exact customer artwork file.',
  },
  {
    code: '04',
    icon: Repeat,
    title: 'Single Piece to Bulk Drops',
    description: 'Order a single personalized piece or outfit an entire studio launch.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <Reveal>
        <div className="mb-7 border-b border-neutral-200 pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
            05 // THE ATELIER STANDARD
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-black sm:text-2xl">
            Why Choose Carpe Diem
          </h2>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Reveal key={item.title} delay={idx * 70}>
              <div className="group relative h-full overflow-hidden border border-neutral-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-black hover:shadow-lg">
                <span className="absolute left-0 top-0 h-[2px] w-full origin-left scale-x-0 bg-orange-500 transition-transform duration-300 group-hover:scale-x-100" />
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center border border-neutral-200 bg-neutral-50 text-black transition-colors duration-300 group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-neutral-400 transition-colors group-hover:text-orange-600">
                    {item.code}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-black">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                  {item.description}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
