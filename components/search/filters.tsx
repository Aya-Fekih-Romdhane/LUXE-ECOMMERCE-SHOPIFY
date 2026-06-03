'use client';

import { sorting } from '@/lib/constants';
import type { Collection } from '@/lib/shopify/types';
import { createUrl } from '@/lib/utils';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

export function CollectionFilter({
  collections
}: {
  collections: Collection[];
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Collections">
      <p className="mb-4 font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
        Collections
      </p>
      <ul className="space-y-3">
        {collections.map((collection) => {
          const active = pathname === collection.path;
          return (
            <li key={collection.title}>
              <Link
                href={collection.path}
                prefetch
                className={clsx(
                  'font-serif text-sm transition hover:text-ink',
                  active ? 'text-ink underline underline-offset-4' : 'text-on-surface-variant'
                )}
              >
                {collection.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SortFilter() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeSort = searchParams.get('sort');

  return (
    <div>
      <p className="mb-4 font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
        Sort By
      </p>
      <ul className="space-y-3">
        {sorting.map((item) => {
          const params = new URLSearchParams(searchParams.toString());
          if (item.slug) params.set('sort', item.slug);
          else params.delete('sort');
          const active = activeSort === item.slug || (!activeSort && !item.slug);
          return (
            <li key={item.title}>
              <Link
                href={createUrl(pathname, params)}
                prefetch={false}
                className={clsx(
                  'font-serif text-sm transition hover:text-ink',
                  active ? 'text-ink underline underline-offset-4' : 'text-on-surface-variant'
                )}
              >
                {item.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
