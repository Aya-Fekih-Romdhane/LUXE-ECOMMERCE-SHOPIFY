'use server';

import { CUSTOMER_TOKEN_COOKIE } from '@/lib/constants';
import {
  customerAccessTokenCreate,
  customerAccessTokenDelete,
  customerCreate
} from '@/lib/shopify';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export type AuthState = { error?: string } | undefined;

async function setTokenCookie(token: string, expiresAt?: string) {
  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt ? new Date(expiresAt) : undefined
  });
}

export async function login(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get('email') || '');
  const password = String(formData.get('password') || '');

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  const { token, expiresAt, errors } = await customerAccessTokenCreate(
    email,
    password
  );

  if (errors?.length || !token) {
    return {
      error:
        errors?.[0]?.message || 'Incorrect email or password. Please try again.'
    };
  }

  await setTokenCookie(token, expiresAt);
  redirect('/account');
}

export async function register(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get('email') || '');
  const password = String(formData.get('password') || '');
  const firstName = String(formData.get('firstName') || '');
  const lastName = String(formData.get('lastName') || '');

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  const { errors } = await customerCreate({
    email,
    password,
    firstName,
    lastName
  });

  if (errors?.length) {
    return { error: errors[0]?.message || 'Could not create account.' };
  }

  // Auto-login after successful registration.
  const { token, expiresAt } = await customerAccessTokenCreate(email, password);
  if (token) {
    await setTokenCookie(token, expiresAt);
  }
  redirect('/account');
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_TOKEN_COOKIE)?.value;
  if (token) {
    await customerAccessTokenDelete(token);
    cookieStore.delete(CUSTOMER_TOKEN_COOKIE);
  }
  redirect('/account/login');
}
