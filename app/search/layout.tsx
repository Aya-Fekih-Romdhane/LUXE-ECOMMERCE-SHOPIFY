import { CollectionFilter, SortFilter } from '@/components/search/filters';
import { getCollections } from '@/lib/shopify';
import { Suspense } from 'react';

export default async function SearchLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const collections = await getCollections();

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-10">
      <div className="flex flex-col gap-10 md:flex-row">
        <aside className="md:w-56 md:flex-none">
          <div className="sticky top-24 space-y-10">
            <CollectionFilter collections={collections} />
            <Suspense fallback={null}>
              <SortFilter />
            </Suspense>
          </div>
        </aside>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
