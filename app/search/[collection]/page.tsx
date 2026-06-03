import { Grid, ProductGridItems } from '@/components/grid';
import { defaultSort, sorting } from '@/lib/constants';
import { getCollection, getCollectionProducts } from '@/lib/shopify';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: {
  params: Promise<{ collection: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const collection = await getCollection(params.collection);
  if (!collection) return notFound();

  return {
    title: collection.seo?.title || collection.title,
    description:
      collection.seo?.description ||
      collection.description ||
      `${collection.title} collection`
  };
}

export default async function CollectionPage(props: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [params, searchParams] = await Promise.all([
    props.params,
    props.searchParams
  ]);
  const { sort } = searchParams;
  const { sortKey, reverse } =
    sorting.find((item) => item.slug === sort) || defaultSort;

  const collection = await getCollection(params.collection);
  if (!collection) return notFound();

  const products = await getCollectionProducts({
    collection: params.collection,
    sortKey,
    reverse
  });

  return (
    <section>
      <div className="mb-10 border-b border-outline-variant pb-6">
        <h1 className="font-serif text-3xl">{collection.title}</h1>
        {collection.description && (
          <p className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-on-surface-variant">
            {collection.description}
          </p>
        )}
      </div>

      {products.length > 0 ? (
        <Grid>
          <ProductGridItems products={products} />
        </Grid>
      ) : (
        <p className="font-sans text-sm text-on-surface-variant">
          No products in this collection yet.
        </p>
      )}
    </section>
  );
}
