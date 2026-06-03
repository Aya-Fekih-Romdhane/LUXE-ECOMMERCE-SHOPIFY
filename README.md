# LUXE — Headless Shopify Luxury Fashion Storefront

A production-ready, server-rendered luxury fashion e-commerce storefront built on
**Shopify Headless**. Every product, price, inventory count, cart, customer, order,
and checkout comes **directly from the Shopify Storefront API** — there is no mock
data, no localStorage cart, and no static product pages.

## Stack

- **Next.js 15** (App Router, React 19, Server Components, Server Actions)
- **TypeScript** (strict)
- **Tailwind CSS** — custom luxe editorial design system
- **Shopify Storefront GraphQL API** — catalog, cart, customer, checkout
- **Vercel** — deployment target with edge caching + tag revalidation

## Features

| Requirement | Implementation |
|-------------|----------------|
| Luxury editorial homepage | `app/page.tsx` — hero + live New Arrivals + collections |
| Product catalog | `app/search/page.tsx` (SSR, live Storefront query) |
| Product categories | `app/search/[collection]/page.tsx` (Shopify collections) |
| Product search | Storefront `query:` search via `?q=` |
| Product filters & sort | `components/search/filters.tsx` (collection + sort keys) |
| Product detail | `app/product/[handle]/page.tsx` + JSON-LD + recommendations |
| Cart connected to Shopify | Shopify Cart API + server actions + httpOnly `cartId` cookie |
| Shopify checkout | Redirect to Shopify-hosted `checkoutUrl` (PCI-compliant) |
| Customer login | `customerAccessTokenCreate` → httpOnly token cookie |
| Customer account | `app/account/page.tsx` (authenticated SSR) |
| Order history | Live `customer.orders` from Storefront API |
| Responsive mobile | Tailwind responsive layouts throughout |
| SEO | Metadata API, `sitemap.ts`, `robots.ts`, JSON-LD, OpenGraph |
| SSR | All data-fetching routes render on the server per request |

## Project structure

```
luxe-shopify/
├── app/
│   ├── layout.tsx              # root layout, fonts, cart provider
│   ├── page.tsx                # homepage (editorial)
│   ├── robots.ts  sitemap.ts   # SEO
│   ├── not-found.tsx
│   ├── search/
│   │   ├── layout.tsx          # filter + sort sidebar
│   │   ├── page.tsx            # catalog + search
│   │   └── [collection]/page.tsx
│   ├── product/[handle]/page.tsx
│   ├── account/
│   │   ├── page.tsx            # dashboard + order history
│   │   ├── login/  register/
│   │   └── actions.ts          # auth server actions
│   └── api/revalidate/route.ts # Shopify webhook → cache revalidation
├── components/
│   ├── cart/                   # context, modal, add-to-cart, actions
│   ├── product/                # gallery, variant selector
│   ├── search/                 # filters + sort
│   ├── layout/                 # navbar, footer
│   ├── grid/  price.tsx
├── lib/
│   ├── shopify/                # client, queries, mutations, fragments, types
│   ├── constants.ts  utils.ts
├── .github/workflows/ci.yml    # lint + typecheck + build
├── vercel.json                 # deployment config
└── .env.example
```

## Setup

### 1. Create a Shopify Storefront API token

In your Shopify admin: **Settings → Apps and sales channels → Develop apps →
Create an app → Configure Storefront API scopes**, enable:

- `unauthenticated_read_product_listings`
- `unauthenticated_read_product_inventory`
- `unauthenticated_write_checkouts`, `unauthenticated_read_checkouts`
- `unauthenticated_write_customers`, `unauthenticated_read_customers`

Install the app and reveal the **Storefront API access token**.

### 2. Configure environment

```bash
cp .env.example .env.local
# fill in SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN
```

### 3. Run

```bash
npm install
npm run dev        # http://localhost:3000
```

### 4. Build

```bash
npm run build && npm start
```

## Deployment (Vercel)

1. Import the GitHub repo into Vercel.
2. Add the environment variables from `.env.example` in
   **Project → Settings → Environment Variables**.
3. Deploy. The `main` branch auto-deploys (see `vercel.json`).

### Cache revalidation webhook (optional but recommended)

Add a Shopify webhook (product/collection create, update, delete) pointing at:

```
https://<your-domain>/api/revalidate?secret=<SHOPIFY_REVALIDATION_SECRET>
```

This keeps the storefront in sync the moment your catalog changes.

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SHOPIFY_STORE_DOMAIN` | ✅ | `your-store.myshopify.com` |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | ✅ | Storefront API token |
| `SHOPIFY_API_VERSION` | – | Defaults to `2025-01` |
| `NEXT_PUBLIC_SITE_URL` | ✅ (prod) | Canonical site URL for SEO |
| `SHOPIFY_REVALIDATION_SECRET` | – | Secret for the revalidation webhook |

## License

Proprietary — © Luxe Editorial.
