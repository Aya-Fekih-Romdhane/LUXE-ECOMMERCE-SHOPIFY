import type { Money } from '@/lib/shopify/types';
import { formatPrice } from '@/lib/utils';
import clsx from 'clsx';

export function Price({
  money,
  className
}: {
  money: Money;
  className?: string;
}) {
  return (
    <span className={clsx('font-sans', className)} suppressHydrationWarning>
      {formatPrice(money)}
    </span>
  );
}
