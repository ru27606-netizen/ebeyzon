import React from 'react';

export interface CloudImageProps {
  src?: string | null;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
}

const CloudImage: React.FC<CloudImageProps> = ({ src, alt = '', width, height, className }) => {
  if (!src || src === '') {
    return <div className={`bg-gray-200 ${className || ''}`} style={{ width, height }} />;
  }

  // Build srcSet by replacing extension for WebP and AVIF, but not for data URLs or local images
  const buildSrcSet = () => {
    if (src.startsWith('data:') || src.startsWith('/')) return undefined;
    const webpSrc = src.replace(/\.(jpg|png|jpeg)/, '.webp');
    const avifSrc = src.replace(/\.(jpg|png|jpeg)/, '.avif');
    return `${webpSrc} 1x, ${avifSrc} 2x`;
  };

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading="lazy"
      style={{ maxWidth: '100%', height: 'auto' }}
      srcSet={buildSrcSet()}
      sizes="(max-width: 600px) 100vw, 600px"
    />
  );
};

export default CloudImage;
