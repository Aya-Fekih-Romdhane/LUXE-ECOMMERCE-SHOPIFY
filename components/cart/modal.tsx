'use client';

import { Price } from '@/components/price';
import { DEFAULT_OPTION } from '@/lib/constants';
import type { CartItem } from '@/lib/shopify/types';
import { createUrl } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';
import { useCart } from './cart-context';
import {
  redirectToCheckout,
  removeItem,
  updateItemQuantity
} from './actions';

function DeleteButton({ merchandiseId }: { merchandiseId: string }) {
  const [, formAction] = useActionState(removeItem, null);
  return (
    <form action={formAction.bind(null, merchandiseId)}>
      <button
        type="submit"
        aria-label="Remove item"
        className="text-on-surface-variant transition hover:text-ink"
      >
        <span className="material-symbols-outlined text-base align-middle">
          close
        </span>
      </button>
    </form>
  );
}

function QuantityButton({
  merchandiseId,
  quantity,
  type
}: {
  merchandiseId: string;
  quantity: number;
  type: 'plus' | 'minus';
}) {
  const [, formAction] = useActionState(updateItemQuantity, null);
  const newQuantity = type === 'plus' ? quantity + 1 : quantity - 1;
  return (
    <form action={formAction.bind(null, { merchandiseId, quantity: newQuantity })}>
      <button
        type="submit"
        aria-label={type === 'plus' ? 'Increase quantity' : 'Decrease quantity'}
        className="h-8 w-8 text-on-surface-variant transition hover:text-ink"
      >
        {type === 'plus' ? '+' : '–'}
      </button>
    </form>
  );
}

function CheckoutButton() {
  const [, formAction, pending] = useActionState(redirectToCheckout, null);
  return (
    <form action={formAction}>
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-ink py-5 text-center font-sans text-xs uppercase tracking-luxe text-surface transition hover:opacity-90 disabled:opacity-60"
      >
        {pending ? 'Redirecting…' : 'Secure Checkout'}
      </button>
    </form>
  );
}

export function CartModal() {
  const { cart } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const quantityRef = useRef(cart?.totalQuantity);
  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);

  useEffect(() => {
    if (cart?.totalQuantity && cart.totalQuantity !== quantityRef.current) {
      if (!isOpen) setIsOpen(true);
      quantityRef.current = cart.totalQuantity;
    }
  }, [isOpen, cart?.totalQuantity]);

  return (
    <>
      <button
        aria-label="Open cart"
        onClick={open}
        className="relative text-ink transition hover:opacity-70"
      >
        <span className="material-symbols-outlined">shopping_bag</span>
        {cart?.totalQuantity ? (
          <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-surface">
            {cart.totalQuantity}
          </span>
        ) : null}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={close}
          />
          <div className="absolute right-0 top-0 flex h-full w-full flex-col bg-surface p-6 md:w-[420px]">
            <div className="flex items-center justify-between border-b border-outline-variant pb-4">
              <p className="font-serif text-xl">Your Bag</p>
              <button aria-label="Close cart" onClick={close}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {!cart || cart.lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4">
                <span className="material-symbols-outlined text-5xl text-outline">
                  shopping_bag
                </span>
                <p className="font-sans text-sm uppercase tracking-luxe text-on-surface-variant">
                  Your bag is empty
                </p>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between overflow-hidden">
                <ul className="flex-1 space-y-6 overflow-y-auto py-6">
                  {cart.lines
                    .sort((a, b) =>
                      a.merchandise.product.title.localeCompare(
                        b.merchandise.product.title
                      )
                    )
                    .map((item: CartItem, i: number) => {
                      const merchandiseUrl = createUrl(
                        `/product/${item.merchandise.product.handle}`,
                        new URLSearchParams(
                          item.merchandise.selectedOptions.reduce(
                            (acc, o) => ({ ...acc, [o.name.toLowerCase()]: o.value }),
                            {}
                          )
                        )
                      );
                      return (
                        <li
                          key={i}
                          className="flex gap-4 border-b border-outline-variant pb-6"
                        >
                          <Link href={merchandiseUrl} onClick={close}>
                            <div className="relative h-24 w-20 overflow-hidden bg-surface-container">
                              <Image
                                fill
                                sizes="80px"
                                alt={
                                  item.merchandise.product.featuredImage
                                    ?.altText ||
                                  item.merchandise.product.title
                                }
                                src={
                                  item.merchandise.product.featuredImage?.url
                                }
                                className="object-cover"
                              />
                            </div>
                          </Link>
                          <div className="flex flex-1 flex-col justify-between">
                            <div className="flex justify-between">
                              <Link href={merchandiseUrl} onClick={close}>
                                <p className="font-serif text-sm">
                                  {item.merchandise.product.title}
                                </p>
                                {item.merchandise.title !== DEFAULT_OPTION && (
                                  <p className="text-xs uppercase tracking-wide text-on-surface-variant">
                                    {item.merchandise.title}
                                  </p>
                                )}
                              </Link>
                              <DeleteButton
                                merchandiseId={item.merchandise.id}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center border border-outline-variant">
                                <QuantityButton
                                  merchandiseId={item.merchandise.id}
                                  quantity={item.quantity}
                                  type="minus"
                                />
                                <span className="w-6 text-center text-sm">
                                  {item.quantity}
                                </span>
                                <QuantityButton
                                  merchandiseId={item.merchandise.id}
                                  quantity={item.quantity}
                                  type="plus"
                                />
                              </div>
                              <Price
                                money={item.cost.totalAmount}
                                className="text-sm"
                              />
                            </div>
                          </div>
                        </li>
                      );
                    })}
                </ul>

                <div className="space-y-4 border-t border-outline-variant pt-6">
                  <div className="flex justify-between text-sm text-on-surface-variant">
                    <span>Taxes</span>
                    <Price money={cart.cost.totalTaxAmount} />
                  </div>
                  <div className="flex justify-between font-serif text-lg">
                    <span>Total</span>
                    <Price money={cart.cost.totalAmount} />
                  </div>
                  <CheckoutButton />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
