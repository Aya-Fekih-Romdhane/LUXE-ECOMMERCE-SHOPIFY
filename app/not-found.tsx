import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="font-sans text-[11px] uppercase tracking-luxe text-on-surface-variant">
        Error 404
      </p>
      <h1 className="mt-4 font-serif text-4xl">Page Not Found</h1>
      <p className="mt-4 font-sans text-sm text-on-surface-variant">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-8 border-b border-ink pb-1 font-sans text-xs uppercase tracking-luxe transition hover:opacity-70"
      >
        Return Home
      </Link>
    </div>
  );
}
