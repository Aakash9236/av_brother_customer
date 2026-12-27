'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { Layers, Plus } from 'lucide-react';
import { api, formatINR } from '@/lib/api';
import { useCartStore } from '@/store/cart';
import { useToastStore } from '@/store/toast';
import { useCartFlyStore } from '@/lib/motion';
import type { ProductCardData } from '@/components/ProductCard';

export function PdpBundleSection({ slug }: { slug: string }) {
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useToastStore((s) => s.show);
  const launchFly = useCartFlyStore((s) => s.launchFly);
  const [addingId, setAddingId] = useState<string | null>(null);

  const { data: bundleItems } = useQuery({
    queryKey: ['product-bundle', slug],
    queryFn: async () => {
      const res = await api.get<{ data: ProductCardData[] }>(`/products/${slug}/bundle`);
      return res.data.data;
    },
  });

  if (!bundleItems || bundleItems.length === 0) return null;

  const handleQuickPair = async (item: ProductCardData, el: HTMLElement) => {
    const inStockVariant =
      item.variants?.find((v) => (v.inventory?.quantityAvailable ?? 0) > 0) || item.variants?.[0];
    if (!inStockVariant) {
      showToast('Select size on product page', 'info');
      return;
    }
    setAddingId(item.id);
    try {
      await addItem(inStockVariant.id, 1);
      launchFly(el, item.coverImageUrl);
      showToast(`Paired "${item.title}" to your bag`, 'success');
    } catch {
      showToast('Unable to add pairing right now', 'error');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <section className="mt-12 rounded-2xl border border-line-subtle bg-gradient-to-br from-brand-50/60 via-surface-card to-peach-100/50 p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-700">
            <Layers className="h-3.5 w-3.5" />
            Complete the Look
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink-primary">
            Frequently Styled Together
          </h2>
        </div>
        <span className="rounded-full bg-surface-card px-3 py-1 text-xs font-medium text-ink-secondary shadow-xs">
          Ships together in 1 express parcel
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {bundleItems.map((item) => {
          const price = item.variants?.[0]?.sellingPricePaise ?? 0;
          const mrp = item.variants?.[0]?.mrpPaise ?? price;
          const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

          return (
            <div
              key={item.id}
              className="flex items-center gap-4 rounded-xl border border-line-subtle bg-surface-card p-3 transition-shadow hover:shadow-sm"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-secondary"
              >
                {item.coverImageUrl && (
                  <Image
                    src={item.coverImageUrl}
                    alt={item.title}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                  {item.category?.name || 'Atelier Pairing'}
                </p>
                <Link
                  href={`/products/${item.slug}`}
                  className="mt-0.5 block truncate text-sm font-medium text-ink-primary hover:underline"
                >
                  {item.title}
                </Link>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-xs">
                  <span className="font-semibold text-ink-primary">{formatINR(price)}</span>
                  {discount > 0 && (
                    <span className="rounded bg-peach-200 px-1.5 py-0.5 text-[10px] font-semibold text-brand-900">
                      -{discount}%
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={addingId === item.id}
                  onClick={(e) => handleQuickPair(item, e.currentTarget)}
                  className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-700 px-3 py-1 text-[11px] font-medium text-white transition-colors hover:bg-brand-900 disabled:opacity-50"
                >
                  <Plus className="h-3 w-3" />
                  {addingId === item.id ? 'Adding...' : 'Quick Pair'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
