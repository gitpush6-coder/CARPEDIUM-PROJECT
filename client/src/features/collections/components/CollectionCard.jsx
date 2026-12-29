import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause } from 'lucide-react';
import ImageWithFallback from '../../../components/ui/ImageWithFallback.jsx';

const COLLECTION_VIDEO_CONFIG = {
  'studio-basics': {
    video: '/videos/studio-basics.mp4',
    poster: '/images/studio-basics-poster.svg',
    showControls: true,
    respectReducedMotion: true,
  },
  'streetwear-drop': {
    video: '/videos/streetwear-drop.mp4',
    poster: '/images/streetwear-drop-poster.svg',
    showControls: false,
    respectReducedMotion: false,
  },
  'teams-events': {
    video: '/videos/teams-events.mp4',
    poster: '/images/teams-events-poster.svg',
    showControls: false,
    respectReducedMotion: false,
  },
};

export default function CollectionCard({ collection }) {
  const count =
    typeof collection.productCount === 'number'
      ? collection.productCount
      : typeof collection.itemCount === 'number'
        ? collection.itemCount
        : null;

  const normalizedSlug = String(collection.slug || '').toLowerCase();
  const normalizedName = String(collection.name || '').toLowerCase();
  const videoConfig =
    COLLECTION_VIDEO_CONFIG[normalizedSlug] ||
    (normalizedName === 'studio basics'
      ? COLLECTION_VIDEO_CONFIG['studio-basics']
      : normalizedName === 'streetwear drop'
        ? COLLECTION_VIDEO_CONFIG['streetwear-drop']
        : normalizedName === 'teams & events'
          ? COLLECTION_VIDEO_CONFIG['teams-events']
          : null);

  const videoSrc = collection.video || videoConfig?.video || '';
  const showControls = Boolean(videoConfig?.showControls);
  const respectReducedMotion = Boolean(videoConfig?.respectReducedMotion);
  const posterSrc =
    videoConfig?.poster || collection.image || '/images/product-tee-black.jpg';

  const videoRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    respectReducedMotion && typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (!videoSrc || !respectReducedMotion || typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => {
      const reduced = Boolean(mediaQuery.matches);
      setPrefersReducedMotion(reduced);
      const vid = videoRef.current;
      if (vid && reduced && !vid.paused) {
        vid.pause();
      }
    };
    mediaQuery.addEventListener?.('change', handleChange);
    return () => mediaQuery.removeEventListener?.('change', handleChange);
  }, [videoSrc, respectReducedMotion]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoSrc || videoFailed || prefersReducedMotion) return;
    const playPromise = vid.play?.();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, [videoSrc, videoFailed, prefersReducedMotion]);

  const handleTogglePlayback = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      const p = vid.play?.();
      if (p && typeof p.catch === 'function') {
        p.catch(() => setIsPlaying(false));
      }
    } else {
      vid.pause();
    }
  };

  const targetHref = `/shop?collection=${encodeURIComponent(collection.slug || collection.name)}`;

  return (
    <article className="group flex flex-col border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-black hover:shadow-md">
      {videoSrc && !videoFailed ? (
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900">
          <Link
            to={targetHref}
            aria-label={`Explore ${collection.name}`}
            className="block h-full w-full"
          >
            <video
              ref={videoRef}
              src={videoSrc}
              poster={posterSrc}
              autoPlay={!prefersReducedMotion}
              loop
              muted
              playsInline
              controls={false}
              preload="metadata"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={() => setVideoFailed(true)}
              aria-label={`${collection.name} product showcase video`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </Link>
          {showControls && (
            <button
              type="button"
              onClick={handleTogglePlayback}
              aria-label={
                isPlaying
                  ? `Pause ${collection.name} showcase video`
                  : `Play ${collection.name} showcase video`
              }
              aria-pressed={isPlaying}
              className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 border border-white/20 bg-black/75 px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-xs transition-colors hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          )}
        </div>
      ) : (
        <Link
          to={targetHref}
          className="aspect-[4/3] w-full overflow-hidden bg-neutral-100"
        >
          <ImageWithFallback
            src={posterSrc}
            alt={collection.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {count !== null && (
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-500">
              {count} {count === 1 ? 'Product' : 'Products'}
            </p>
          )}
          <h3 className="mt-1 text-lg font-semibold text-black">{collection.name}</h3>
          {collection.description && (
            <p className="mt-2 text-sm text-neutral-600">{collection.description}</p>
          )}
        </div>
        <div className="mt-5">
          <Link
            to={targetHref}
            className="inline-block border border-black px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-black transition-colors hover:bg-black hover:text-white"
          >
            Explore Collection
          </Link>
        </div>
      </div>
    </article>
  );
}
