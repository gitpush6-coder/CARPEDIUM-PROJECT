import { useState } from 'react';

export default function ImageWithFallback({
  src,
  alt,
  fallbackSrc = '/images/product-tee-black.svg',
  className = '',
}) {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
      className={className}
    />
  );
}
