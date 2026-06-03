'use client';

import { register, type AuthState } from '@/app/account/actions';
import Link from 'next/link';
import { useActionState } from 'react';

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    register,
    undefined
  );

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-center font-serif text-3xl">Create Account</h1>
      <p className="mt-3 text-center font-sans text-sm text-on-surface-variant">
        Join Luxe for a faster checkout and order tracking.
      </p>

      <form action={formAction} className="mt-10 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
              First name
            </label>
            <input
              name="firstName"
              type="text"
              autoComplete="given-name"
              className="w-full border border-outline-variant bg-transparent px-4 py-3 outline-none focus:border-ink"
            />
          </div>
          <div>
            <label className="mb-2 block font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
              Last name
            </label>
            <input
              name="lastName"
              type="text"
              autoComplete="family-name"
              className="w-full border border-outline-variant bg-transparent px-4 py-3 outline-none focus:border-ink"
            />
          </div>
        </div>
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
            minLength={8}
            autoComplete="new-password"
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
          {pending ? 'Creating…' : 'Create Account'}
        </button>
      </form>

      <p className="mt-8 text-center font-sans text-sm text-on-surface-variant">
        Already have an account?{' '}
        <Link href="/account/login" className="text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
