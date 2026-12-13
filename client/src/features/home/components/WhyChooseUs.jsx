import { Sparkles, Printer, PackageCheck, Repeat } from 'lucide-react';
import Reveal from '../../../components/common/Reveal.jsx';

const PILLARS = [
  {
    icon: Printer,
    title: 'Precision Print Calibration',
    description: 'Calibrated DTF and screen transfer profiles for sharp typography and deep blacks.',
  },
  {
    icon: Sparkles,
    title: 'Luxury Streetwear Blanks',
    description: 'Pre-shrunk, combed heavyweight cotton garments built to hold boxy structure.',
  },
  {
    icon: PackageCheck,
    title: 'Design-to-Order Traceability',
    description: 'Every custom garment is matched to the exact customer artwork file.',
  },
  {
    icon: Repeat,
    title: 'Single Piece to Bulk Drops',
    description: 'Order a single personalized piece or outfit an entire studio launch.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
      <Reveal>
        <div className="mb-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
            THE ATELIER STANDARD
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-black sm:text-2xl">
            Why Choose Carpe Diem
          </h2>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Reveal key={item.title} delay={idx * 70}>
              <div className="group h-full border border-neutral-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-black hover:shadow-md">
                <Icon className="h-5 w-5 text-black transition-transform duration-300 group-hover:scale-110" />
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
