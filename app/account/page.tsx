import { logout } from '@/app/account/actions';
import { Price } from '@/components/price';
import { CUSTOMER_TOKEN_COOKIE } from '@/lib/constants';
import { getCustomer } from '@/lib/shopify';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Account',
  robots: { index: false, follow: false }
};

export default async function AccountPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_TOKEN_COOKIE)?.value;

  if (!token) {
    redirect('/account/login');
  }

  const customer = await getCustomer(token);

  // Token expired or invalid — send back to login.
  if (!customer) {
    redirect('/account/login');
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-16 md:px-10">
      <div className="flex items-end justify-between border-b border-outline-variant pb-8">
        <div>
          <h1 className="font-serif text-3xl">
            {customer.firstName
              ? `Hello, ${customer.firstName}`
              : 'My Account'}
          </h1>
          <p className="mt-2 font-sans text-sm text-on-surface-variant">
            {customer.email}
          </p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="border-b border-ink pb-1 font-sans text-xs uppercase tracking-luxe transition hover:opacity-70"
          >
            Sign Out
          </button>
        </form>
      </div>

      <section className="mt-12">
        <h2 className="mb-6 font-serif text-2xl">Order History</h2>

        {customer.orders.length === 0 ? (
          <p className="font-sans text-sm text-on-surface-variant">
            You have no orders yet.
          </p>
        ) : (
          <ul className="space-y-8">
            {customer.orders.map((order) => (
              <li
                key={order.id}
                className="border border-outline-variant p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
                  <div>
                    <p className="font-serif text-lg">
                      Order #{order.orderNumber}
                    </p>
                    <p className="font-sans text-xs uppercase tracking-luxe text-on-surface-variant">
                      {new Date(order.processedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <Price
                      money={order.currentTotalPrice}
                      className="block font-serif text-lg"
                    />
                    <span className="font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
                      {order.fulfillmentStatus?.toLowerCase()}
                    </span>
                  </div>
                </div>
                <ul className="mt-4 space-y-2">
                  {order.lineItems.map((item, i) => (
                    <li
                      key={i}
                      className="flex justify-between font-sans text-sm text-on-surface-variant"
                    >
                      <span>
                        {item.title}{' '}
                        <span className="text-outline">× {item.quantity}</span>
                      </span>
                      {item.variant?.price && (
                        <Price money={item.variant.price} />
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
