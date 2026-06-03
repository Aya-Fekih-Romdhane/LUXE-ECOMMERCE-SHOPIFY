import { getCollections } from '@/lib/shopify';
import Link from 'next/link';

export async function Footer() {
  const collections = (await getCollections()).slice(0, 6);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-outline-variant/60 bg-surface">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-4 md:px-10">
        <div className="md:col-span-1">
          <span className="font-serif text-2xl tracking-luxe">LUXE</span>
          <p className="mt-4 max-w-xs font-sans text-sm leading-relaxed text-on-surface-variant">
            Quietly considered luxury. Crafted in limited editions, made to endure.
          </p>
        </div>

        <div>
          <p className="mb-5 font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
            Shop
          </p>
          <ul className="space-y-3">
            <li>
              <Link href="/search" className="text-sm transition hover:text-ink">
                All Products
              </Link>
            </li>
            {collections.map((c) => (
              <li key={c.handle}>
                <Link
                  href={c.path}
                  className="text-sm text-on-surface-variant transition hover:text-ink"
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-5 font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
            Assistance
          </p>
          <ul className="space-y-3 text-sm text-on-surface-variant">
            <li>
              <Link href="/account" className="transition hover:text-ink">
                My Account
              </Link>
            </li>
            <li>
              <Link href="/account" className="transition hover:text-ink">
                Order History
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-5 font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
            The Maison
          </p>
          <p className="font-sans text-sm leading-relaxed text-on-surface-variant">
            Powered by Shopify. Secure payments and worldwide shipping.
          </p>
        </div>
      </div>

      <div className="border-t border-outline-variant/60 py-6">
        <p className="text-center font-sans text-[11px] uppercase tracking-luxe text-outline">
          © {year} Luxe Editorial. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
