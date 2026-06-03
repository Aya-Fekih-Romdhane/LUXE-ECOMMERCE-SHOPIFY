import { Grid, ProductGridItems } from '@/components/grid';
import { getCollections, getProducts } from '@/lib/shopify';
import type { Metadata } from 'next';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  description:
    'Limited-edition luxury ready-to-wear, crafted to endure. Discover the new season at Luxe.',
  openGraph: { type: 'website' }
};

export default async function HomePage() {
  const [latest, collections] = await Promise.all([
    getProducts({ sortKey: 'CREATED_AT', reverse: true }),
    getCollections()
  ]);

  const featured = latest.slice(0, 8);
  const editorialCollections = collections
    .filter((c) => c.handle)
    .slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-surface-container">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="mb-6 font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
            The New Season
          </p>
          <h1 className="font-serif text-5xl leading-tight md:text-7xl">
            Quiet Luxury,
            <br />
            Considered.
          </h1>
          <p className="mx-auto mt-8 max-w-md font-sans text-sm leading-relaxed text-on-surface-variant">
            A wardrobe of essentials, cut from the finest materials and made in
            limited editions.
          </p>
          <Link
            href="/search"
            className="mt-10 inline-block border-b border-ink pb-1 font-sans text-xs uppercase tracking-luxe transition hover:opacity-70"
          >
            Explore the Collection
          </Link>
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-10">
        <div className="mb-12 flex items-end justify-between">
          <h2 className="font-serif text-3xl">New Arrivals</h2>
          <Link
            href="/search"
            className="border-b border-ink pb-1 font-sans text-xs uppercase tracking-luxe transition hover:opacity-70"
          >
            View All
          </Link>
        </div>
        {featured.length ? (
          <Grid>
            <ProductGridItems products={featured} />
          </Grid>
        ) : (
          <p className="font-sans text-sm text-on-surface-variant">
            Products will appear here once your Shopify catalog is connected.
          </p>
        )}
      </section>

      {/* Collections */}
      {editorialCollections.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-24 md:px-10">
          <div className="grid gap-6 md:grid-cols-3">
            {editorialCollections.map((c) => (
              <Link
                key={c.handle}
                href={c.path}
                className="group relative flex aspect-[3/4] items-end overflow-hidden bg-surface-container p-8"
              >
                <div className="relative z-10">
                  <p className="font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
                    Collection
                  </p>
                  <h3 className="mt-2 font-serif text-2xl">{c.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
