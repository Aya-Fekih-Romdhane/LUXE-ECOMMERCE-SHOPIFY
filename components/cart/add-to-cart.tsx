'use client';

import { addItem } from '@/components/cart/actions';
import type { Product, ProductVariant } from '@/lib/shopify/types';
import { useSearchParams } from 'next/navigation';
import { useActionState } from 'react';

function SubmitButton({
  availableForSale,
  selectedVariantId
}: {
  availableForSale: boolean;
  selectedVariantId: string | undefined;
}) {
  const base =
    'w-full bg-ink text-surface font-sans text-xs uppercase tracking-luxe py-5 transition-all duration-300';

  if (!availableForSale) {
    return (
      <button disabled className={`${base} cursor-not-allowed opacity-50`}>
        Sold Out
      </button>
    );
  }

  if (!selectedVariantId) {
    return (
      <button
        aria-label="Please select an option"
        disabled
        className={`${base} cursor-not-allowed opacity-60`}
      >
        Add To Bag
      </button>
    );
  }

  return (
    <button
      aria-label="Add to cart"
      className={`${base} hover:opacity-90 active:scale-[0.99]`}
    >
      Add To Bag
    </button>
  );
}

export function AddToCart({ product }: { product: Product }) {
  const { variants, availableForSale } = product;
  const [message, formAction] = useActionState(addItem, null);
  const searchParams = useSearchParams();

  const defaultVariantId = variants.length === 1 ? variants[0]?.id : undefined;

  const variant = variants.find((v: ProductVariant) =>
    v.selectedOptions.every(
      (option) => option.value === searchParams.get(option.name.toLowerCase())
    )
  );

  const selectedVariantId = variant?.id || defaultVariantId;
  const addItemAction = formAction.bind(null, selectedVariantId);

  return (
    <form action={addItemAction}>
      <SubmitButton
        availableForSale={availableForSale}
        selectedVariantId={selectedVariantId}
      />
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </form>
  );
}
