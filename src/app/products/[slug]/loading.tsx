export default function ProductDetailLoading() {
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-12 lg:px-8">
      <div className="lg:col-span-7">
        <div className="aspect-[3/4] w-full animate-pulse rounded-2xl border border-line-subtle bg-surface-secondary" />
        <div className="mt-4 grid grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-lg bg-surface-secondary" />
          ))}
        </div>
      </div>
      <div className="space-y-4 lg:col-span-5">
        <div className="h-3.5 w-28 animate-pulse rounded bg-surface-secondary" />
        <div className="h-9 w-4/5 animate-pulse rounded-lg bg-surface-secondary" />
        <div className="h-7 w-40 animate-pulse rounded-md bg-surface-secondary" />
        <div className="h-24 w-full animate-pulse rounded-2xl bg-surface-secondary" />
        <div className="flex gap-2.5 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 w-16 animate-pulse rounded-lg bg-surface-secondary" />
          ))}
        </div>
        <div className="h-12 w-full animate-pulse rounded-xl bg-brand-200/60" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-peach-200/60" />
      </div>
    </div>
  );
}
