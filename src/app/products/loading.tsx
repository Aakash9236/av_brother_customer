import { ProductCardSkeleton } from '@/components/av-ui';

export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="border-b border-line-subtle pb-6">
        <div className="h-3 w-36 animate-pulse rounded bg-surface-secondary" />
        <div className="mt-3 h-9 w-64 animate-pulse rounded-lg bg-surface-secondary" />
      </div>
      <div className="my-6 h-24 animate-pulse rounded-2xl border border-line-subtle bg-surface-card" />
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
