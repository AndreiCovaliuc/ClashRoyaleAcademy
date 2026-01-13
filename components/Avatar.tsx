'use client';

import Image from 'next/image';

interface AvatarProps {
  src: string;
  alt: string;
  size: number;
  className?: string;
}

export default function Avatar({ src, alt, size, className = '' }: AvatarProps) {
  // Check if the image is a data URL (base64)
  const isDataUrl = src.startsWith('data:');

  if (isDataUrl) {
    // Use regular img tag for base64/data URLs
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        style={{ width: size, height: size }}
      />
    );
  }

  // Use Next.js Image for external URLs
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={className}
      unoptimized
    />
  );
}
