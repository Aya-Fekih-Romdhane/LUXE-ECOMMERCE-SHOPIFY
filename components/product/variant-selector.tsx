'use client';

import type { ProductOption, ProductVariant } from '@/lib/shopify/types';
import { createUrl } from '@/lib/utils';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import clsx from 'clsx';

type Combination = {
  id: string;
  availableForSale: boolean;
  [key: string]: string | boolean;
};

export function VariantSelector({
  options,
  variants
}: {
  options: ProductOption[];
  variants: ProductVariant[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hasNoOptionsOrJustOneOption =
    !options.length ||
    (options.length === 1 && options[0]?.values.length === 1);

  if (hasNoOptionsOrJustOneOption) return null;

  const combinations: Combination[] = variants.map((variant) => ({
    id: variant.id,
    availableForSale: variant.availableForSale,
    ...variant.selectedOptions.reduce(
      (acc, option) => ({ ...acc, [option.name.toLowerCase()]: option.value }),
      {}
    )
  }));

  return (
    <div className="space-y-6">
      {options.map((option) => (
        <div key={option.id}>
          <p className="mb-3 font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
            {option.name}
          </p>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const optionNameLowerCase = option.name.toLowerCase();
              const optionParams = new URLSearchParams(
                searchParams.toString()
              );
              optionParams.set(optionNameLowerCase, value);

              const filtered = Array.from(optionParams.entries()).filter(
                ([key, val]) =>
                  options.find(
                    (o) =>
                      o.name.toLowerCase() === key &&
                      o.values.includes(val)
                  )
              );
              const isAvailableForSale = combinations.find((combination) =>
                filtered.every(
                  ([key, val]) => combination[key] === val
                )
              )?.availableForSale;

              const isActive =
                searchParams.get(optionNameLowerCase) === value;

              return (
                <button
                  key={value}
                  aria-disabled={!isAvailableForSale}
                  disabled={!isAvailableForSale}
                  title={`${option.name} ${value}${
                    !isAvailableForSale ? ' (Out of stock)' : ''
                  }`}
                  onClick={() => {
                    router.replace(
                      createUrl(pathname, optionParams),
                      { scroll: false }
                    );
                  }}
                  className={clsx(
                    'min-w-[44px] border px-4 py-2 text-sm transition',
                    {
                      'border-ink bg-ink text-surface': isActive,
                      'border-outline-variant hover:border-ink':
                        !isActive && isAvailableForSale,
                      'cursor-not-allowed border-outline-variant text-outline line-through':
                        !isAvailableForSale
                    }
                  )}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
