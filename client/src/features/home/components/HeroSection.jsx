import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Upload, Sparkles } from 'lucide-react';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';
import { useScrollReveal } from '../../../hooks/useScrollReveal.js';
import { useCountUp } from '../../../hooks/useCountUp.js';

const HERO_WORDS = ['WEAR', 'YOUR', 'IDENTITY'];
const SPEC_TICKER = [
  'PDF VECTOR PRESERVED',
  '260–420 GSM COMBED COTTON',
  'CUSTOM STREETWEAR BLANKS',
  'ZERO MINIMUM RUNS',
  '300 DPI ATELIER CALIBRATION',
];

export default function HeroSection() {
  const sectionRef = useRef(null);
  const [statsRef, statsVisible] = useScrollReveal();
  const minGsm = useCountUp(260, statsVisible, 700);
  const maxGsm = useCountUp(420, statsVisible, 900);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, translateX: 0, translateY: 0 });
  const [scrollState, setScrollState] = useState({ offsetY: 0, progress: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        const heroHeight = sectionRef.current?.offsetHeight || 560;
        const progress = Math.min(1, Math.max(0, y / heroHeight));
        setScrollState({
          offsetY: Math.min(28, Math.max(0, y * 0.065)),
          progress,
        });
        rafId = null;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 5.5).toFixed(2)),
      rotateY: Number((x * 6.5).toFixed(2)),
      translateX: Number((x * 7).toFixed(2)),
      translateY: Number((y * 7).toFixed(2)),
    });
  };

  const resetTilt = () => {
    setTilt({ rotateX: 0, rotateY: 0, translateX: 0, translateY: 0 });
  };

  const leaveOpacity = 1 - scrollState.progress * 0.14;
  const leaveTranslateY = -(scrollState.progress * 8);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-neutral-200 bg-white transition-opacity duration-300"
    >
      {/* Subtle Architectural Texture + Moving Light Effects */}
      <div
        aria-hidden="true"
        style={{ transform: `translate3d(0, ${scrollState.offsetY * 0.45}px, 0)` }}
        className="cd-editorial-grid animate-cd-ambient pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="animate-cd-light-sweep pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-orange-500/[0.08] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-cd-light-sweep pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-orange-400/[0.05] blur-3xl"
        style={{ animationDelay: '4s' }}
      />

      <div
        style={{
          opacity: leaveOpacity,
          transform: `translate3d(0, ${leaveTranslateY}px, 0)`,
          transition: 'opacity 180ms ease-out, transform 180ms ease-out',
        }}
        className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-12"
      >
        <div className="space-y-5 lg:col-span-6">
          {/* Eyebrow: subtle fade-in */}
          <div
            style={{ animationDelay: '60ms' }}
            className="animate-cd-fade-in inline-flex items-center gap-2 border border-neutral-300 bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-black shadow-2xs"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-500" />
            <span>CARPE DIEM · CUSTOM PRINTING ATELIER</span>
          </div>

          {/* Headline: Word-by-word upward reveal + orange highlight animation on IDENTITY */}
          <h1 className="text-4xl font-bold tracking-tight text-black sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
            {HERO_WORDS.map((word, idx) => {
              const isIdentity = word === 'IDENTITY';
              return (
                <span key={word} className="mr-3 inline-block overflow-hidden pb-1.5 align-bottom">
                  <span
                    style={{ animationDelay: `${140 + idx * 120}ms` }}
                    className={`animate-cd-word relative ${isIdentity ? 'text-black' : ''}`}
                  >
                    {isIdentity ? (
                      <span className="relative inline-block">
                        <span className="relative z-10 bg-gradient-to-r from-black via-orange-600 to-orange-500 bg-clip-text text-transparent">
                          {word}
                        </span>
                        <span className="text-orange-500">.</span>
                        <span
                          aria-hidden="true"
                          style={{ animationDelay: '520ms' }}
                          className="animate-cd-highlight-sweep absolute -bottom-0.5 left-0 h-[3px] w-full origin-left bg-gradient-to-r from-orange-500 to-orange-400"
                        />
                      </span>
                    ) : (
                      word
                    )}
                  </span>
                </span>
              );
            })}
          </h1>

          {/* Description: slight fade and upward movement */}
          <p
            style={{ animationDelay: '420ms' }}
            className="animate-cd-fade-up max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base"
          >
            Premium clothing. Custom designs. Made personal. Upload your original PDF or high-resolution artwork onto heavyweight essentials.
          </p>

          {/* Staggered CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/shop"
              style={{ animationDelay: '520ms' }}
              className="animate-cd-fade-up group relative inline-flex items-center gap-2.5 overflow-hidden bg-black px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-neutral-900 hover:shadow-lg active:scale-[0.98]"
            >
              <span className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-orange-500 transition-transform duration-300 group-hover:scale-x-100" />
              <span>SHOP COLLECTION</span>
              <ArrowRight className="h-4 w-4 text-orange-400 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <Link
              to="/customize"
              style={{ animationDelay: '640ms' }}
              className="animate-cd-fade-up group inline-flex items-center gap-2 border border-black bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-black transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-500 hover:bg-orange-50/40 hover:shadow-sm active:scale-[0.98]"
            >
              <Upload className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-orange-600" />
              <span>CREATE YOUR DESIGN</span>
            </Link>
          </div>

          {/* Animated Statistics Reveal & Count-Up */}
          <div
            ref={statsRef}
            className="grid grid-cols-3 gap-4 border-t border-neutral-200 pt-5 text-xs"
          >
            <div
              style={{ animationDelay: '720ms' }}
              className={`transition-all duration-700 ${
                statsVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
              }`}
            >
              <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-black">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                PDF Ready
              </p>
              <p className="mt-0.5 text-neutral-500">Original file preserved</p>
            </div>
            <div
              style={{ animationDelay: '820ms' }}
              className={`transition-all duration-700 delay-100 ${
                statsVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
              }`}
            >
              <p className="font-semibold uppercase tracking-wider text-black tabular-nums">
                {minGsm}–{maxGsm} GSM
              </p>
              <p className="mt-0.5 text-neutral-500">Heavyweight blanks</p>
            </div>
            <div
              style={{ animationDelay: '920ms' }}
              className={`transition-all duration-700 delay-200 ${
                statsVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
              }`}
            >
              <p className="font-semibold uppercase tracking-wider text-black">
                No Minimums
              </p>
              <p className="mt-0.5 text-neutral-500">Single or team runs</p>
            </div>
          </div>
        </div>

        {/* Hero Visual Frame with Gentle Scroll Parallax, Floating Visual Accents & 3D Tilt */}
        <div
          className="relative lg:col-span-6"
          onMouseMove={handleMouseMove}
          onMouseLeave={resetTilt}
          style={{ perspective: '1000px' }}
        >
          {/* Subtle decorative corner framing (non-distracting floating accent) */}
          <div
            aria-hidden="true"
            style={{ transform: `translate3d(0, ${-scrollState.offsetY * 0.35}px, 0)` }}
            className="pointer-events-none absolute -right-2 -top-2 hidden h-12 w-12 border-r-2 border-t-2 border-orange-500/50 sm:block"
          />
          <div
            aria-hidden="true"
            style={{ transform: `translate3d(0, ${scrollState.offsetY * 0.25}px, 0)` }}
            className="pointer-events-none absolute -bottom-2 -left-2 hidden h-12 w-12 border-b-2 border-l-2 border-black/30 sm:block"
          />

          <div
            style={{
              transform: `translate3d(0, ${scrollState.offsetY}px, 0) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translate3d(${tilt.translateX}px, ${tilt.translateY}px, 0)`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="animate-cd-zoom group relative aspect-[4/3] w-full overflow-hidden border border-neutral-200 bg-neutral-100 shadow-md transition-all duration-300 hover:border-orange-500/80 hover:shadow-xl"
          >
            <div className="animate-cd-float h-full w-full">
              <ImageWithFallback
                src="/images/hero-atelier.svg"
                alt="Carpe Diem custom printing studio preview"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="animate-cd-float-alt pointer-events-none absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 border border-black/10 bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-black shadow-2xs backdrop-blur-xs">
              <Sparkles className="h-3 w-3 text-orange-500" />
              <span>Atelier Studio Preview</span>
            </div>
            <div className="animate-cd-float pointer-events-none absolute bottom-3.5 right-3.5 border border-black/10 bg-black/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white shadow-2xs">
              300 DPI · Vector Safe
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Spec Ticker */}
      <div className="overflow-hidden border-t border-neutral-200 bg-neutral-950 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-300">
        <div className="cd-marquee-track">
          {[...SPEC_TICKER, ...SPEC_TICKER].map((label, idx) => (
            <span key={`${label}-${idx}`} className="inline-flex items-center gap-4 px-5">
              <span className="h-1 w-1 rounded-full bg-orange-500" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
