import Link from 'next/link';
import { AvLogo } from '@/components/av-ui';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
      <AvLogo variant="mark" size="lg" theme="dark" />
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
        This Piece Could Not Be Found
      </h1>
      <p className="mt-3 text-sm text-ink-secondary">
        The page or garment you are looking for may have moved or is no longer available.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-brand-900 px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-brand-700"
        >
          Return Home
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-line-default bg-surface-card px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink-primary transition-colors hover:border-brand-500"
        >
          Browse Catalog
        </Link>
      </div>
    </div>
  );
}
