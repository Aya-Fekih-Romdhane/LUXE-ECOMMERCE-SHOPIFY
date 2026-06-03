import { getCollections, getProducts } from '@/lib/shopify';
import { baseUrl } from '@/lib/utils';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = baseUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/search',
    '/account',
    '/account/login',
    '/account/register'
  ].map((route) => ({
    url: `${url}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: route === '' ? 1 : 0.7
  }));

  try {
    const [products, collections] = await Promise.all([
      getProducts({}),
      getCollections()
    ]);

    const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
      url: `${url}/product/${product.handle}`,
      lastModified: product.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.9
    }));

    const collectionRoutes: MetadataRoute.Sitemap = collections
      .filter((c) => c.handle)
      .map((collection) => ({
        url: `${url}${collection.path}`,
        lastModified: collection.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.8
      }));

    return [...staticRoutes, ...collectionRoutes, ...productRoutes];
  } catch {
    // If Shopify is unreachable at build/runtime, still return static routes.
    return staticRoutes;
  }
}
