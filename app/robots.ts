import { baseUrl } from '@/lib/utils';
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/account', '/api/']
    },
    sitemap: `${baseUrl()}/sitemap.xml`,
    host: baseUrl()
  };
}
