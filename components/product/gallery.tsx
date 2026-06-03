'use client';

import type { Image as ShopifyImage } from '@/lib/shopify/types';
import Image from 'next/image';
import { useState } from 'react';

export function Gallery({ images }: { images: ShopifyImage[] }) {
  const [selected, setSelected] = useState(0);

  if (!images.length) {
    return (
      <div className="flex aspect-[3/4] items-center justify-center bg-surface-container text-outline">
        No image
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-[3/4] overflow-hidden bg-surface-container">
        <Image
          src={images[selected]!.url}
          alt={images[selected]!.altText}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {images.map((image, i) => (
            <button
              key={image.url}
              onClick={() => setSelected(i)}
              aria-label={`View image ${i + 1}`}
              className={`relative aspect-square overflow-hidden bg-surface-container ${
                i === selected ? 'ring-1 ring-ink' : 'opacity-70'
              }`}
            >
              <Image
                src={image.url}
                alt={image.altText}
                fill
                sizes="100px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
