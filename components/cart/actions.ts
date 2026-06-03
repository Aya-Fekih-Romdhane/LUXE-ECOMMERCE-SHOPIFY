'use server';

import { TAGS, CART_ID_COOKIE } from '@/lib/constants';
import {
  addToCart,
  createCart,
  getCart,
  removeFromCart,
  updateCart
} from '@/lib/shopify';
import { revalidateTag } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

async function resolveCartId(): Promise<string> {
  const cookieStore = await cookies();
  let cartId = cookieStore.get(CART_ID_COOKIE)?.value;

  if (!cartId) {
    const cart = await createCart();
    cartId = cart.id!;
    cookieStore.set(CART_ID_COOKIE, cartId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/'
    });
  }

  return cartId;
}

export async function addItem(
  prevState: unknown,
  selectedVariantId: string | undefined
) {
  if (!selectedVariantId) {
    return 'Please select a size and option.';
  }

  try {
    const cartId = await resolveCartId();
    await addToCart(cartId, [{ merchandiseId: selectedVariantId, quantity: 1 }]);
    revalidateTag(TAGS.cart);
  } catch (e) {
    return 'Error adding item to cart.';
  }
}

export async function removeItem(prevState: unknown, merchandiseId: string) {
  try {
    const cookieStore = await cookies();
    const cartId = cookieStore.get(CART_ID_COOKIE)?.value;
    if (!cartId) return 'Missing cart ID.';

    const cart = await getCart(cartId);
    if (!cart) return 'Error fetching cart.';

    const lineItem = cart.lines.find(
      (line) => line.merchandise.id === merchandiseId
    );
    if (lineItem && lineItem.id) {
      await removeFromCart(cartId, [lineItem.id]);
      revalidateTag(TAGS.cart);
    } else {
      return 'Item not found in cart.';
    }
  } catch (e) {
    return 'Error removing item from cart.';
  }
}

export async function updateItemQuantity(
  prevState: unknown,
  payload: { merchandiseId: string; quantity: number }
) {
  const { merchandiseId, quantity } = payload;
  try {
    const cookieStore = await cookies();
    const cartId = cookieStore.get(CART_ID_COOKIE)?.value;
    if (!cartId) return 'Missing cart ID.';

    const cart = await getCart(cartId);
    if (!cart) return 'Error fetching cart.';

    const lineItem = cart.lines.find(
      (line) => line.merchandise.id === merchandiseId
    );

    if (lineItem && lineItem.id) {
      if (quantity === 0) {
        await removeFromCart(cartId, [lineItem.id]);
      } else {
        await updateCart(cartId, [
          { id: lineItem.id, merchandiseId, quantity }
        ]);
      }
    } else if (quantity > 0) {
      await addToCart(cartId, [{ merchandiseId, quantity }]);
    }
    revalidateTag(TAGS.cart);
  } catch (e) {
    return 'Error updating item quantity.';
  }
}

export async function redirectToCheckout() {
  const cookieStore = await cookies();
  const cartId = cookieStore.get(CART_ID_COOKIE)?.value;
  if (!cartId) return 'Missing cart ID.';

  const cart = await getCart(cartId);
  if (!cart) return 'Error fetching cart.';

  // Hand off to Shopify's secure, hosted checkout.
  redirect(cart.checkoutUrl);
}
