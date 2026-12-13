import { useEffect, useState } from 'react';

export default function BrandLoader({ isLoading }) {
  const [shouldRender, setShouldRender] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    const fadeTimer = setTimeout(() => setFadingOut(true), 120);
    const removeTimer = setTimeout(() => setShouldRender(false), 450);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, [isLoading]);

  if (!shouldRender) return null;

  return (
    <div
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white text-black transition-opacity duration-300 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center">
        <div className="flex h-12 w-12 items-center justify-center bg-black text-sm font-bold tracking-[0.18em] text-white">
          CD
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.34em] text-black">
          CARPE DIEM
        </p>
        <div className="mt-5 h-[2px] w-40 overflow-hidden bg-neutral-200">
          <div className="animate-cd-progress h-full w-1/2 bg-black" />
        </div>
      </div>
    </div>
  );
}
