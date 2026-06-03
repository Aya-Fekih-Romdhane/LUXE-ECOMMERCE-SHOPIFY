import { Price } from '@/components/price';
import type { Product } from '@/lib/shopify/types';
import Image from 'next/image';
import Link from 'next/link';

export function ProductGridItems({ products }: { products: Product[] }) {
  return (
    <>
      {products.map((product) => (
        <Link
          key={product.handle}
          href={`/product/${product.handle}`}
          prefetch
          className="group block animate-fadeIn"
        >
          <div className="relative aspect-[3/4] overflow-hidden bg-surface-container">
            {product.featuredImage ? (
              <Image
                src={product.featuredImage.url}
                alt={product.featuredImage.altText || product.title}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-outline">
                No image
              </div>
            )}
            {!product.availableForSale && (
              <span className="absolute left-3 top-3 bg-ink px-3 py-1 text-[10px] uppercase tracking-luxe text-surface">
                Sold Out
              </span>
            )}
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="font-serif text-base">{product.title}</h3>
            <Price
              money={product.priceRange.minVariantPrice}
              className="text-sm text-on-surface-variant"
            />
          </div>
        </Link>
      ))}
    </>
  );
}

export function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {children}
    </div>
  );
}
