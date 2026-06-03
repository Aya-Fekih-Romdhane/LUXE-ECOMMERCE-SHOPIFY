import { AddToCart } from '@/components/cart/add-to-cart';
import { Grid, ProductGridItems } from '@/components/grid';
import { Price } from '@/components/price';
import { Gallery } from '@/components/product/gallery';
import { VariantSelector } from '@/components/product/variant-selector';
import { getProduct, getProductRecommendations } from '@/lib/shopify';
import { baseUrl } from '@/lib/utils';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const product = await getProduct(params.handle);
  if (!product) return notFound();

  const { url, width, height, altText: alt } = product.featuredImage || {};
  const indexable = !product.tags.includes('nextjs-frontend-hidden');

  return {
    title: product.seo?.title || product.title,
    description: product.seo?.description || product.description,
    robots: { index: indexable, follow: indexable },
    openGraph: url
      ? { images: [{ url, width, height, alt }] }
      : undefined
  };
}

export default async function ProductPage(props: {
  params: Promise<{ handle: string }>;
}) {
  const params = await props.params;
  const product = await getProduct(params.handle);
  if (!product) return notFound();

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    image: product.featuredImage?.url,
    brand: { '@type': 'Brand', name: product.vendor || 'Luxe' },
    offers: {
      '@type': 'AggregateOffer',
      availability: product.availableForSale
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      priceCurrency: product.priceRange.minVariantPrice.currencyCode,
      lowPrice: product.priceRange.minVariantPrice.amount,
      highPrice: product.priceRange.maxVariantPrice.amount,
      url: `${baseUrl()}/product/${product.handle}`
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-10">
        <div className="grid gap-12 lg:grid-cols-2">
          <Gallery images={product.images} />

          <div className="lg:sticky lg:top-24 lg:self-start">
            {product.vendor && (
              <p className="mb-3 font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
                {product.vendor}
              </p>
            )}
            <h1 className="font-serif text-4xl leading-tight">
              {product.title}
            </h1>
            <Price
              money={product.priceRange.minVariantPrice}
              className="mt-4 block text-lg"
            />

            <div className="my-8">
              <VariantSelector
                options={product.options}
                variants={product.variants}
              />
            </div>

            <AddToCart product={product} />

            {product.descriptionHtml && (
              <div
                className="prose prose-sm mt-10 max-w-none font-sans text-on-surface-variant"
                dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
              />
            )}
          </div>
        </div>

        <Suspense>
          <RelatedProducts id={product.id} />
        </Suspense>
      </div>
    </>
  );
}

async function RelatedProducts({ id }: { id: string }) {
  const related = await getProductRecommendations(id);
  if (!related.length) return null;

  return (
    <section className="mt-24">
      <h2 className="mb-10 font-serif text-2xl">You May Also Like</h2>
      <Grid>
        <ProductGridItems products={related.slice(0, 4)} />
      </Grid>
    </section>
  );
}
