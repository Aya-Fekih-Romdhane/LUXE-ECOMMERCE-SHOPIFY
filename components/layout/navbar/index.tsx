import { CartModal } from '@/components/cart/modal';
import { Search } from '@/components/layout/navbar/search';
import { getMenu } from '@/lib/shopify';
import type { Menu } from '@/lib/shopify/types';
import Link from 'next/link';

export async function Navbar() {
  const menu = await getMenu('main-menu');

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/60 bg-surface/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
        <div className="flex flex-1 items-center gap-8">
          <ul className="hidden gap-8 md:flex">
            {(menu.length
              ? menu
              : ([
                  { title: 'Shop All', path: '/search' },
                  { title: 'Women', path: '/search/women' },
                  { title: 'Men', path: '/search/men' }
                ] as Menu[])
            ).map((item) => (
              <li key={item.title}>
                <Link
                  href={item.path}
                  prefetch
                  className="font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant transition hover:text-ink"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Link href="/" className="flex-1 text-center" aria-label="Luxe — home">
          <span className="font-serif text-2xl tracking-luxe">LUXE</span>
        </Link>

        <div className="flex flex-1 items-center justify-end gap-5">
          <Search />
          <Link
            href="/account"
            aria-label="Account"
            className="text-ink transition hover:opacity-70"
          >
            <span className="material-symbols-outlined">person</span>
          </Link>
          <CartModal />
        </div>
      </nav>
    </header>
  );
}
