import { revalidate } from '@/lib/shopify';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

// Shopify webhook target — call POST /api/revalidate?secret=... on product or
// collection create/update/delete to keep storefront caches fresh.
export async function POST(req: NextRequest) {
  return revalidate(req);
}
