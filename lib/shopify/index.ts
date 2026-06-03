import { revalidateTag } from 'next/cache';
import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import {
  HIDDEN_PRODUCT_TAG,
  SHOPIFY_GRAPHQL_API_ENDPOINT,
  TAGS
} from '@/lib/constants';
import { ensureStartsWith } from '@/lib/utils';
import {
  addToCartMutation,
  createCartMutation,
  customerAccessTokenCreateMutation,
  customerAccessTokenDeleteMutation,
  customerCreateMutation,
  editCartItemsMutation,
  removeFromCartMutation
} from './mutations';
import {
  getCartQuery,
  getCollectionProductsQuery,
  getCollectionQuery,
  getCollectionsQuery,
  getCustomerQuery,
  getMenuQuery,
  getProductQuery,
  getProductRecommendationsQuery,
  getProductsQuery
} from './queries';
import {
  Cart,
  Collection,
  Connection,
  Customer,
  Image,
  Menu,
  Order,
  Product,
  ShopifyCart,
  ShopifyCollection,
  ShopifyCustomer,
  ShopifyProduct
} from './types';

const domain = process.env.SHOPIFY_STORE_DOMAIN
  ? ensureStartsWith(process.env.SHOPIFY_STORE_DOMAIN, 'https://')
  : '';
const apiVersion = process.env.SHOPIFY_API_VERSION || '2025-01';
const endpoint = `${domain}${SHOPIFY_GRAPHQL_API_ENDPOINT(apiVersion)}`;
const key = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN!;

type ExtractVariables<T> = T extends { variables: object }
  ? T['variables']
  : never;

export async function shopifyFetch<T>({
  query,
  variables,
  headers: customHeaders,
  cache = 'force-cache',
  tags
}: {
  query: string;
  variables?: ExtractVariables<T>;
  headers?: HeadersInit;
  cache?: RequestCache;
  tags?: string[];
}): Promise<{ status: number; body: T }> {
  if (!domain || !key) {
    throw new Error(
      'Missing Shopify environment variables. Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN.'
    );
  }

  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': key,
        ...customHeaders
      },
      body: JSON.stringify({ query, ...(variables && { variables }) }),
      cache,
      ...(tags && { next: { tags } })
    });

    const body = await result.json();

    if (body.errors) {
      throw body.errors[0];
    }

    return { status: result.status, body };
  } catch (e) {
    throw {
      cause: (e as { cause?: string })?.cause?.toString() || 'unknown',
      status: (e as { status?: number })?.status || 500,
      message: (e as Error)?.message,
      query
    };
  }
}

// ---------------------------------------------------------------------------
// Reshape helpers — flatten edges/nodes into plain arrays.
// ---------------------------------------------------------------------------

const removeEdgesAndNodes = <T>(array: Connection<T>): T[] =>
  array.edges.map((edge) => edge.node);

const reshapeImages = (images: Connection<Image>, productTitle: string) =>
  removeEdgesAndNodes(images).map((image) => {
    const filename = image.url.match(/.*\/(.*)\..*/)?.[1];
    return {
      ...image,
      altText: image.altText || `${productTitle} - ${filename}`
    };
  });

const reshapeProduct = (
  product: ShopifyProduct,
  filterHiddenProducts = true
): Product | undefined => {
  if (
    !product ||
    (filterHiddenProducts && product.tags?.includes(HIDDEN_PRODUCT_TAG))
  ) {
    return undefined;
  }

  const { images, variants, ...rest } = product;

  return {
    ...rest,
    images: reshapeImages(images, product.title),
    variants: removeEdgesAndNodes(variants)
  };
};

const reshapeProducts = (products: ShopifyProduct[]): Product[] => {
  const reshaped: Product[] = [];
  for (const product of products) {
    if (product) {
      const r = reshapeProduct(product);
      if (r) reshaped.push(r);
    }
  }
  return reshaped;
};

const reshapeCart = (cart: ShopifyCart): Cart => {
  if (!cart.cost?.totalTaxAmount) {
    cart.cost.totalTaxAmount = {
      amount: '0.0',
      currencyCode: cart.cost.totalAmount.currencyCode
    };
  }
  return { ...cart, lines: removeEdgesAndNodes(cart.lines) };
};

const reshapeCollection = (
  collection: ShopifyCollection
): Collection | undefined => {
  if (!collection) return undefined;
  return { ...collection, path: `/search/${collection.handle}` };
};

const reshapeCollections = (collections: ShopifyCollection[]): Collection[] => {
  const reshaped: Collection[] = [];
  for (const collection of collections) {
    const r = reshapeCollection(collection);
    if (r) reshaped.push(r);
  }
  return reshaped;
};

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------

export async function createCart(): Promise<Cart> {
  const res = await shopifyFetch<{
    data: { cartCreate: { cart: ShopifyCart } };
  }>({ query: createCartMutation, cache: 'no-store' } as never);
  return reshapeCart(res.body.data.cartCreate.cart);
}

export async function addToCart(
  cartId: string,
  lines: { merchandiseId: string; quantity: number }[]
): Promise<Cart> {
  const res = await shopifyFetch<{
    data: { cartLinesAdd: { cart: ShopifyCart } };
  }>({
    query: addToCartMutation,
    variables: { cartId, lines },
    cache: 'no-store'
  } as never);
  return reshapeCart(res.body.data.cartLinesAdd.cart);
}

export async function removeFromCart(
  cartId: string,
  lineIds: string[]
): Promise<Cart> {
  const res = await shopifyFetch<{
    data: { cartLinesRemove: { cart: ShopifyCart } };
  }>({
    query: removeFromCartMutation,
    variables: { cartId, lineIds },
    cache: 'no-store'
  } as never);
  return reshapeCart(res.body.data.cartLinesRemove.cart);
}

export async function updateCart(
  cartId: string,
  lines: { id: string; merchandiseId: string; quantity: number }[]
): Promise<Cart> {
  const res = await shopifyFetch<{
    data: { cartLinesUpdate: { cart: ShopifyCart } };
  }>({
    query: editCartItemsMutation,
    variables: { cartId, lines },
    cache: 'no-store'
  } as never);
  return reshapeCart(res.body.data.cartLinesUpdate.cart);
}

export async function getCart(cartId: string): Promise<Cart | undefined> {
  const res = await shopifyFetch<{ data: { cart: ShopifyCart } }>({
    query: getCartQuery,
    variables: { cartId },
    cache: 'no-store'
  } as never);

  if (!res.body.data.cart) return undefined;
  return reshapeCart(res.body.data.cart);
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------

export async function getCollection(
  handle: string
): Promise<Collection | undefined> {
  const res = await shopifyFetch<{ data: { collection: ShopifyCollection } }>({
    query: getCollectionQuery,
    tags: [TAGS.collections],
    variables: { handle }
  } as never);
  return reshapeCollection(res.body.data.collection);
}

export async function getCollections(): Promise<Collection[]> {
  let res;
  try {
    res = await shopifyFetch<{
      data: { collections: Connection<ShopifyCollection> };
    }>({ query: getCollectionsQuery, tags: [TAGS.collections] } as never);
  } catch {
    // Storefront unreachable / not configured yet — keep the UI rendering.
    return [
      {
        handle: '',
        title: 'All',
        description: 'All products',
        seo: { title: 'All', description: 'All products' },
        path: '/search',
        updatedAt: new Date(0).toISOString()
      }
    ];
  }

  const shopifyCollections = removeEdgesAndNodes(res.body.data.collections);
  const collections = [
    {
      handle: '',
      title: 'All',
      description: 'All products',
      seo: { title: 'All', description: 'All products' },
      path: '/search',
      updatedAt: new Date(0).toISOString()
    },
    ...reshapeCollections(shopifyCollections).filter(
      (c) => !c.handle.startsWith('hidden')
    )
  ];

  return collections;
}

export async function getCollectionProducts({
  collection,
  reverse,
  sortKey
}: {
  collection: string;
  reverse?: boolean;
  sortKey?: string;
}): Promise<Product[]> {
  const res = await shopifyFetch<{
    data: { collection: { products: Connection<ShopifyProduct> } };
  }>({
    query: getCollectionProductsQuery,
    tags: [TAGS.collections, TAGS.products],
    variables: {
      handle: collection,
      reverse,
      sortKey: sortKey === 'CREATED_AT' ? 'CREATED' : sortKey
    }
  } as never);

  if (!res.body.data.collection) return [];
  return reshapeProducts(
    removeEdgesAndNodes(res.body.data.collection.products)
  );
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function getProduct(handle: string): Promise<Product | undefined> {
  const res = await shopifyFetch<{ data: { product: ShopifyProduct } }>({
    query: getProductQuery,
    tags: [TAGS.products],
    variables: { handle }
  } as never);
  return reshapeProduct(res.body.data.product, false);
}

export async function getProducts({
  query,
  reverse,
  sortKey
}: {
  query?: string;
  reverse?: boolean;
  sortKey?: string;
}): Promise<Product[]> {
  try {
    const res = await shopifyFetch<{
      data: { products: Connection<ShopifyProduct> };
    }>({
      query: getProductsQuery,
      tags: [TAGS.products],
      variables: { query, reverse, sortKey }
    } as never);

    return reshapeProducts(removeEdgesAndNodes(res.body.data.products));
  } catch {
    return [];
  }
}

export async function getProductRecommendations(
  productId: string
): Promise<Product[]> {
  const res = await shopifyFetch<{
    data: { productRecommendations: ShopifyProduct[] };
  }>({
    query: getProductRecommendationsQuery,
    tags: [TAGS.products],
    variables: { productId }
  } as never);

  return reshapeProducts(res.body.data.productRecommendations);
}

// ---------------------------------------------------------------------------
// Menu
// ---------------------------------------------------------------------------

export async function getMenu(handle: string): Promise<Menu[]> {
  let res;
  try {
    res = await shopifyFetch<{
      data: { menu?: { items: { title: string; url: string }[] } };
    }>({
      query: getMenuQuery,
      tags: [TAGS.collections],
      variables: { handle }
    } as never);
  } catch {
    return [];
  }

  return (
    res.body.data.menu?.items.map((item) => ({
      title: item.title,
      path: item.url
        .replace(domain, '')
        .replace('/collections', '/search')
        .replace('/pages', '')
    })) || []
  );
}

// ---------------------------------------------------------------------------
// Customer (login / register / account / orders)
// ---------------------------------------------------------------------------

type CustomerUserError = { code?: string; field?: string[]; message: string };

export async function customerAccessTokenCreate(
  email: string,
  password: string
): Promise<{ token?: string; expiresAt?: string; errors: CustomerUserError[] }> {
  const res = await shopifyFetch<{
    data: {
      customerAccessTokenCreate: {
        customerAccessToken: { accessToken: string; expiresAt: string } | null;
        customerUserErrors: CustomerUserError[];
      };
    };
  }>({
    query: customerAccessTokenCreateMutation,
    variables: { input: { email, password } },
    cache: 'no-store'
  } as never);

  const payload = res.body.data.customerAccessTokenCreate;
  return {
    token: payload.customerAccessToken?.accessToken,
    expiresAt: payload.customerAccessToken?.expiresAt,
    errors: payload.customerUserErrors
  };
}

export async function customerCreate(input: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}): Promise<{ errors: CustomerUserError[] }> {
  const res = await shopifyFetch<{
    data: {
      customerCreate: {
        customer: { id: string; email: string } | null;
        customerUserErrors: CustomerUserError[];
      };
    };
  }>({
    query: customerCreateMutation,
    variables: { input },
    cache: 'no-store'
  } as never);

  return { errors: res.body.data.customerCreate.customerUserErrors };
}

export async function customerAccessTokenDelete(token: string): Promise<void> {
  await shopifyFetch({
    query: customerAccessTokenDeleteMutation,
    variables: { customerAccessToken: token },
    cache: 'no-store'
  } as never);
}

export async function getCustomer(token: string): Promise<Customer | undefined> {
  const res = await shopifyFetch<{ data: { customer: ShopifyCustomer | null } }>(
    {
      query: getCustomerQuery,
      variables: { customerAccessToken: token },
      cache: 'no-store'
    } as never
  );

  const customer = res.body.data.customer;
  if (!customer) return undefined;

  const orders: Order[] = removeEdgesAndNodes(customer.orders).map((order) => ({
    ...order,
    lineItems: removeEdgesAndNodes(order.lineItems)
  }));

  return { ...customer, orders };
}

// ---------------------------------------------------------------------------
// Webhook revalidation — keep storefront caches in sync with Shopify.
// ---------------------------------------------------------------------------

export async function revalidate(req: NextRequest): Promise<NextResponse> {
  const collectionWebhooks = [
    'collections/create',
    'collections/delete',
    'collections/update'
  ];
  const productWebhooks = [
    'products/create',
    'products/delete',
    'products/update'
  ];
  const topic = (await headers()).get('x-shopify-topic') || 'unknown';
  const secret = req.nextUrl.searchParams.get('secret');
  const isCollectionUpdate = collectionWebhooks.includes(topic);
  const isProductUpdate = productWebhooks.includes(topic);

  if (!secret || secret !== process.env.SHOPIFY_REVALIDATION_SECRET) {
    return NextResponse.json({ status: 401 });
  }

  if (!isCollectionUpdate && !isProductUpdate) {
    return NextResponse.json({ status: 200 });
  }

  if (isCollectionUpdate) revalidateTag(TAGS.collections);
  if (isProductUpdate) revalidateTag(TAGS.products);

  return NextResponse.json({ status: 200, revalidated: true, now: Date.now() });
}
