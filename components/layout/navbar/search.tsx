'use client';

import { createUrl } from '@/lib/utils';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export function Search() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const search = form.search as HTMLInputElement;
    const newParams = new URLSearchParams(searchParams.toString());
    if (search.value) newParams.set('q', search.value);
    else newParams.delete('q');
    router.push(createUrl('/search', newParams));
    setOpen(false);
  }

  return (
    <>
      <button
        aria-label="Search"
        onClick={() => setOpen(true)}
        className="text-ink transition hover:opacity-70"
      >
        <span className="material-symbols-outlined">search</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-surface/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 pt-32">
            <div className="flex items-center justify-between">
              <p className="font-serif text-xl">Search</p>
              <button aria-label="Close search" onClick={() => setOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={onSubmit} className="border-b border-ink pb-3">
              <input
                key={searchParams.get('q')}
                type="text"
                name="search"
                placeholder="Search the collection…"
                autoComplete="off"
                autoFocus
                defaultValue={searchParams.get('q') || ''}
                className="w-full bg-transparent font-serif text-2xl outline-none placeholder:text-outline"
              />
            </form>
          </div>
        </div>
      )}
    </>
  );
}
