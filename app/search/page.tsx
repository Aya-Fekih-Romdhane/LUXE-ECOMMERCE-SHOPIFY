import { Grid, ProductGridItems } from '@/components/grid';
import { defaultSort, sorting } from '@/lib/constants';
import { getProducts } from '@/lib/shopify';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop All',
  description: 'Browse the full Luxe collection of limited-edition ready-to-wear.'
};

export default async function SearchPage({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { sort, q: searchValue } = await searchParams;
  const { sortKey, reverse } =
    sorting.find((item) => item.slug === sort) || defaultSort;

  const products = await getProducts({
    sortKey,
    reverse,
    query: typeof searchValue === 'string' ? searchValue : undefined
  });

  const resultsText = products.length === 1 ? 'result' : 'results';

  return (
    <section>
      <div className="mb-10 flex items-baseline justify-between border-b border-outline-variant pb-6">
        <h1 className="font-serif text-3xl">
          {searchValue ? `Results for “${searchValue}”` : 'Shop All'}
        </h1>
        <p className="font-sans text-xs uppercase tracking-luxe text-on-surface-variant">
          {products.length} {resultsText}
        </p>
      </div>

      {products.length > 0 ? (
        <Grid>
          <ProductGridItems products={products} />
        </Grid>
      ) : (
        <p className="font-sans text-sm text-on-surface-variant">
          {searchValue
            ? `No products found for “${searchValue}”.`
            : 'No products available yet.'}
        </p>
      )}
    </section>
  );
}
