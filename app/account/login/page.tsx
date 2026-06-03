'use client';

import { login, type AuthState } from '@/app/account/actions';
import Link from 'next/link';
import { useActionState } from 'react';

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    login,
    undefined
  );

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-center font-serif text-3xl">Sign In</h1>
      <p className="mt-3 text-center font-sans text-sm text-on-surface-variant">
        Access your account and order history.
      </p>

      <form action={formAction} className="mt-10 space-y-5">
        <div>
          <label className="mb-2 block font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
            Email
          </label>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full border border-outline-variant bg-transparent px-4 py-3 outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="mb-2 block font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
            Password
          </label>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full border border-outline-variant bg-transparent px-4 py-3 outline-none focus:border-ink"
          />
        </div>

        {state?.error && (
          <p className="font-sans text-sm text-red-700" role="alert">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-ink py-4 font-sans text-xs uppercase tracking-luxe text-surface transition hover:opacity-90 disabled:opacity-60"
        >
          {pending ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p className="mt-8 text-center font-sans text-sm text-on-surface-variant">
        New to Luxe?{' '}
        <Link href="/account/register" className="text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </div>
  );
}
