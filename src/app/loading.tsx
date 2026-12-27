export default function AppLoading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="h-8 w-52 animate-pulse rounded-lg bg-surface-secondary" />
      <div className="mt-6 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl border border-line-subtle bg-surface-secondary" />
        ))}
      </div>
    </div>
  );
}
