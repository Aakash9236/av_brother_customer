'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { api } from '@/lib/api';
import { ProductCard, ProductCardData } from '@/components/ProductCard';
import { ProductCardSkeleton } from '@/components/av-ui';

export default function WishlistPage() {
  const { data: items, isLoading } = useQuery({
    queryKey: ['my-wishlist'],
    queryFn: async () => {
      const res = await api.get<{ data: { id: string; product: ProductCardData }[] }>('/wishlist');
      return res.data.data;
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Curated Pieces</p>
      <h1 className="mt-1 font-display text-3xl font-semibold text-ink-primary">Your Wishlist</h1>
      {isLoading ? (
        <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : items && items.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {items.map((w) => (
            <ProductCard key={w.id} product={w.product} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-line-subtle av-glass-surface p-12 text-center shadow-xs">
          <Heart className="mx-auto h-10 w-10 text-peach-600" strokeWidth={1.3} />
          <h2 className="mt-4 font-display text-2xl font-semibold text-ink-primary">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-ink-secondary">
            Save your favourite fabrics and silhouettes to revisit later.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-lg bg-brand-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-powderGlow transition-colors hover:bg-brand-900"
          >
            Explore Catalog
          </Link>
        </div>
      )}
    </div>
  );
}
