// Shopify Storefront API — domain types (reshaped from raw GraphQL responses).

export type Maybe<T> = T | null;

export type Connection<T> = {
  edges: Array<Edge<T>>;
};

export type Edge<T> = {
  node: T;
};

export type Money = {
  amount: string;
  currencyCode: string;
};

export type Image = {
  url: string;
  altText: string;
  width: number;
  height: number;
};

export type SEO = {
  title: string;
  description: string;
};

export type ProductOption = {
  id: string;
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable: number;
  selectedOptions: {
    name: string;
    value: string;
  }[];
  price: Money;
};

export type Product = {
  id: string;
  handle: string;
  availableForSale: boolean;
  title: string;
  description: string;
  descriptionHtml: string;
  options: ProductOption[];
  priceRange: {
    maxVariantPrice: Money;
    minVariantPrice: Money;
  };
  variants: ProductVariant[];
  featuredImage: Image;
  images: Image[];
  seo: SEO;
  tags: string[];
  productType: string;
  vendor: string;
  updatedAt: string;
};

export type CartProduct = {
  id: string;
  handle: string;
  title: string;
  featuredImage: Image;
};

export type CartItem = {
  id: string | undefined;
  quantity: number;
  cost: {
    totalAmount: Money;
  };
  merchandise: {
    id: string;
    title: string;
    selectedOptions: {
      name: string;
      value: string;
    }[];
    product: CartProduct;
  };
};

export type Cart = {
  id: string | undefined;
  checkoutUrl: string;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount: Money;
  };
  lines: CartItem[];
  totalQuantity: number;
};

export type Collection = {
  handle: string;
  title: string;
  description: string;
  seo: SEO;
  image?: Image;
  updatedAt: string;
  path: string;
};

export type Menu = {
  title: string;
  path: string;
};

export type Page = {
  id: string;
  title: string;
  handle: string;
  body: string;
  bodySummary: string;
  seo?: SEO;
  createdAt: string;
  updatedAt: string;
};

// ---- Customer ----

export type CustomerAddress = {
  address1?: string;
  address2?: string;
  city?: string;
  country?: string;
  zip?: string;
};

export type OrderLineItem = {
  title: string;
  quantity: number;
  variant?: {
    image?: Image;
    price: Money;
  };
};

export type Order = {
  id: string;
  orderNumber: number;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  currentTotalPrice: Money;
  lineItems: OrderLineItem[];
};

export type Customer = {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  orders: Order[];
};

// ---- Raw (un-reshaped) shapes returned by the API ----

export type ShopifyProduct = Omit<Product, 'variants' | 'images'> & {
  variants: Connection<ProductVariant>;
  images: Connection<Image>;
};

export type ShopifyCart = Omit<Cart, 'lines'> & {
  lines: Connection<CartItem>;
};

export type ShopifyCollection = Omit<Collection, 'path'>;

export type ShopifyCustomer = Omit<Customer, 'orders'> & {
  orders: Connection<
    Omit<Order, 'lineItems'> & { lineItems: Connection<OrderLineItem> }
  >;
};
