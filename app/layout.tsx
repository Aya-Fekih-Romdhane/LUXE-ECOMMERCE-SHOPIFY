import { CartProvider } from '@/components/cart/cart-context';
import { Footer } from '@/components/layout/footer';
import { Navbar } from '@/components/layout/navbar';
import { CART_ID_COOKIE } from '@/lib/constants';
import { getCart } from '@/lib/shopify';
import { baseUrl } from '@/lib/utils';
import type { Metadata } from 'next';
import { Montserrat, Playfair_Display } from 'next/font/google';
import { cookies } from 'next/headers';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap'
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-montserrat',
  display: 'swap'
});

const { SITE_NAME } = { SITE_NAME: 'Luxe — Minimalist Luxury Fashion' };

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl()),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`
  },
  description:
    'A minimalist luxury fashion house. Limited-edition ready-to-wear, crafted to endure. Powered by Shopify.',
  openGraph: {
    type: 'website',
    siteName: SITE_NAME
  },
  robots: {
    index: true,
    follow: true
  }
};

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const cartId = cookieStore.get(CART_ID_COOKIE)?.value;
  // Pass the promise (not awaited) so the page streams while the cart loads.
  const cartPromise = cartId ? getCart(cartId) : Promise.resolve(undefined);

  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable}`}>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300,0,0&display=swap"
        />
      </head>
      <body>
        <CartProvider cartPromise={cartPromise}>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
