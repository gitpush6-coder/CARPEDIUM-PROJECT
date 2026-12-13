import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Upload } from 'lucide-react';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import { useScrollReveal } from '../../../hooks/useScrollReveal.js';
import { useCountUp } from '../../../hooks/useCountUp.js';

const HERO_WORDS = ['WEAR', 'YOUR', 'IDENTITY'];

export default function HeroSection() {
  const [statsRef, statsVisible] = useScrollReveal();
  const minGsm = useCountUp(260, statsVisible, 700);
  const maxGsm = useCountUp(420, statsVisible, 900);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, translateX: 0, translateY: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 6).toFixed(2)),
      rotateY: Number((x * 7).toFixed(2)),
      translateX: Number((x * 8).toFixed(2)),
      translateY: Number((y * 8).toFixed(2)),
    });
  };

  const resetTilt = () => {
    setTilt({ rotateX: 0, rotateY: 0, translateX: 0, translateY: 0 });
  };

  return (
    <section className="relative overflow-hidden border-b border-neutral-200 bg-white">
      <div
        aria-hidden="true"
        className="animate-cd-ambient pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #000 1px, transparent 1px), linear-gradient(to bottom, #000 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-14">
        <div className="space-y-5 lg:col-span-6">
          <div className="animate-cd-fade-up inline-block border border-black bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-black">
            CARPE DIEM · CUSTOM PRINTING ATELIER
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-black sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
            {HERO_WORDS.map((word, idx) => (
              <span key={word} className="mr-3 inline-block overflow-hidden align-bottom">
                <span
                  style={{ animationDelay: `${idx * 105}ms` }}
                  className="animate-cd-word"
                >
                  {word}
                </span>
              </span>
            ))}
          </h1>

          <p
            style={{ animationDelay: '260ms' }}
            className="animate-cd-fade-up max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base"
          >
            Premium clothing. Custom designs. Made personal. Upload your original PDF or high-resolution artwork onto heavyweight essentials.
          </p>

          <div
            style={{ animationDelay: '360ms' }}
            className="animate-cd-fade-up flex flex-wrap items-center gap-3 pt-1"
          >
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2 bg-black px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-white transition-all duration-200 hover:bg-neutral-800 hover:shadow-md active:scale-[0.98]"
            >
              <span>SHOP COLLECTION</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/customize"
              className="group inline-flex items-center gap-2 border border-black bg-white px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-black transition-all duration-200 hover:bg-neutral-100 hover:shadow-sm active:scale-[0.98]"
            >
              <Upload className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
              <span>CREATE YOUR DESIGN</span>
            </Link>
          </div>

          <div
            ref={statsRef}
            style={{ animationDelay: '460ms' }}
            className="animate-cd-fade-up grid grid-cols-3 gap-4 border-t border-neutral-200 pt-5 text-xs"
          >
            <div>
              <p className="font-semibold uppercase tracking-wider text-black">PDF Ready</p>
              <p className="mt-0.5 text-neutral-500">Original file preserved</p>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-wider text-black tabular-nums">
                {minGsm}–{maxGsm} GSM
              </p>
              <p className="mt-0.5 text-neutral-500">Heavyweight blanks</p>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-wider text-black">No Minimums</p>
              <p className="mt-0.5 text-neutral-500">Single or team runs</p>
            </div>
          </div>
        </div>

        <div
          className="lg:col-span-6"
          onMouseMove={handleMouseMove}
          onMouseLeave={resetTilt}
          style={{ perspective: '1000px' }}
        >
          <div
            style={{
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translate3d(${tilt.translateX}px, ${tilt.translateY}px, 0)`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="animate-cd-zoom group aspect-[4/3] w-full overflow-hidden border border-neutral-200 bg-neutral-100 shadow-sm transition-shadow duration-300 hover:border-black hover:shadow-xl"
          >
            <div className="animate-cd-float h-full w-full">
              <ImageWithFallback
                src="/images/hero-atelier.svg"
                alt="Carpe Diem custom printing studio preview"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
