'use client';

import type { Cart } from '@/lib/shopify/types';
import {
  createContext,
  use,
  useContext,
  useMemo,
  useOptimistic
} from 'react';

type CartContextType = {
  cartPromise: Promise<Cart | undefined>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({
  children,
  cartPromise
}: {
  children: React.ReactNode;
  cartPromise: Promise<Cart | undefined>;
}) {
  return (
    <CartContext.Provider value={{ cartPromise }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }

  const initialCart = use(context.cartPromise);
  const [optimisticCart] = useOptimistic(initialCart, (state) => state);

  return useMemo(() => ({ cart: optimisticCart }), [optimisticCart]);
}
