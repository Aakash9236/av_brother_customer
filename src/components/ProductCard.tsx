'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag } from 'lucide-react';
import { useMemo, useState } from 'react';
import { api, formatINR } from '@/lib/api';
import { BOUNCE_SPRING, LUXURY_EASE, SNAPPY_SPRING, useCartFlyStore } from '@/lib/motion';
import { useCartStore } from '@/store/cart';
import { useToastStore } from '@/store/toast';

export interface ProductCardVariant {
  id: string;
  title?: string;
  mrpPaise: number;
  sellingPricePaise: number;
  inventory?: { quantityAvailable: number } | null;
  attributes?: {
    attribute: { slug: string; name?: string };
    attributeValue: { value: string; colorHex?: string | null };
  }[];
}

export interface ProductCardData {
  id: string;
  title: string;
  slug: string;
  coverImageUrl: string | null;
  isNewArrival?: boolean;
  category?: { name: string; slug: string };
  images?: { url: string; altText?: string | null }[];
  variants?: ProductCardVariant[];
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const defaultVariant = product.variants?.[0];
  const hasDiscount = defaultVariant && defaultVariant.sellingPricePaise < defaultVariant.mrpPaise;
  const discountPct = hasDiscount
    ? Math.round(
        ((defaultVariant.mrpPaise - defaultVariant.sellingPricePaise) / defaultVariant.mrpPaise) * 100,
      )
    : 0;

  const addItem = useCartStore((s) => s.addItem);
  const showToast = useToastStore((s) => s.show);
  const launchFly = useCartFlyStore((s) => s.launchFly);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistBurstKey, setWishlistBurstKey] = useState(0);
  const [addingVariantId, setAddingVariantId] = useState<string | null>(null);

  // Secondary lifestyle/back image for hover swap
  const hoverImageUrl = useMemo(() => {
    const alt = product.images?.find((img) => img.url && img.url !== product.coverImageUrl);
    return alt?.url ?? null;
  }, [product.images, product.coverImageUrl]);

  // Unique color swatches from variants
  const colorSwatches = useMemo(() => {
    const seen = new Map<string, string | null>();
    product.variants?.forEach((v) => {
      const color = v.attributes?.find((a) => a.attribute.slug === 'color');
      if (color && !seen.has(color.attributeValue.value)) {
        seen.set(color.attributeValue.value, color.attributeValue.colorHex ?? null);
      }
    });
    return Array.from(seen.entries()).slice(0, 4);
  }, [product.variants]);

  // Quick-size pills (up to 4 in-stock or all sizes)
  const sizeOptions = useMemo(() => {
    const seen = new Map<string, { variantId: string; inStock: boolean }>();
    product.variants?.forEach((v) => {
      const size = v.attributes?.find((a) => a.attribute.slug === 'size')?.attributeValue.value;
      const label = size || v.title?.split('/')[0]?.trim();
      if (label && !seen.has(label)) {
        seen.set(label, {
          variantId: v.id,
          inStock: (v.inventory?.quantityAvailable ?? 1) > 0,
        });
      }
    });
    return Array.from(seen.entries()).slice(0, 4);
  }, [product.variants]);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (wishlisted) {
        await api.delete(`/wishlist/${product.id}`);
        setWishlisted(false);
        showToast('Removed from wishlist', 'info');
      } else {
        await api.post('/wishlist', { productId: product.id });
        setWishlisted(true);
        setWishlistBurstKey((k) => k + 1);
        showToast('Saved to wishlist', 'success');
      }
    } catch {
      showToast('Sign in to save items to your wishlist', 'error');
    }
  };

  const handleQuickAdd = async (e: React.MouseEvent<HTMLButtonElement>, variantId?: string) => {
    e.preventDefault();
    e.stopPropagation();
    const targetId = variantId ?? defaultVariant?.id;
    if (!targetId) return;
    const triggerEl = e.currentTarget;
    setAddingVariantId(targetId);
    try {
      await addItem(targetId, 1);
      launchFly(triggerEl, product.coverImageUrl);
      showToast(`Added ${product.title} to bag`, 'success');
    } catch (err: unknown) {
      const msg = (
        err as { response?: { data?: { error?: { message?: string } } } }
      )?.response?.data?.error?.message;
      showToast(msg || 'Unable to add item (may be out of stock)', 'error');
    } finally {
      setAddingVariantId(null);
    }
  };

  const inStock = (defaultVariant?.inventory?.quantityAvailable ?? 1) > 0;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={SNAPPY_SPRING}
      className="h-full"
    >
      <Link
        href={`/products/${product.slug}`}
        className="group flex h-full flex-col rounded-xl border border-line-subtle bg-white p-2.5 shadow-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brand-200 hover:shadow-lg sm:p-3"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-surface-secondary">
          {product.coverImageUrl ? (
            <>
              <Image
                src={product.coverImageUrl}
                alt={product.title}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  hoverImageUrl
                    ? 'group-hover:scale-105 group-hover:opacity-0'
                    : 'group-hover:scale-105'
                }`}
              />
              {hoverImageUrl && (
                <Image
                  src={hoverImageUrl}
                  alt={`${product.title} alternate view`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover opacity-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display text-2xl tracking-[0.2em] text-ink-muted">
              AV
            </div>
          )}

          {/* Staging the Focus: subtle bottom scrim on hover */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className="absolute left-2.5 top-2.5 z-10 flex flex-col gap-1.5">
            {product.isNewArrival && (
              <span className="rounded-md bg-surface-primary/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-primary shadow-xs">
                New
              </span>
            )}
            {hasDiscount && (
              <span className="rounded-md bg-brand-700 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-inverse shadow-xs">
                -{discountPct}%
              </span>
            )}
          </div>

          {/* Wishlist Heart: Squash & Stretch + Exaggerated Burst Feedback */}
          <motion.button
            type="button"
            onClick={handleWishlist}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scaleX: 1.15, scaleY: 0.85 }}
            transition={BOUNCE_SPRING}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-surface-primary/95 text-ink-primary shadow-sm backdrop-blur-xs"
          >
            {wishlistBurstKey > 0 && wishlisted && (
              <motion.span
                key={wishlistBurstKey}
                initial={{ scale: 0.5, opacity: 0.8 }}
                animate={{ scale: 1.9, opacity: 0 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#C5A059]"
              />
            )}
            <motion.span
              key={wishlisted ? 'wish-on' : 'wish-off'}
              initial={wishlisted ? { scale: 0.7 } : false}
              animate={{ scale: wishlisted ? [0.7, 1.3, 1] : 1 }}
              transition={BOUNCE_SPRING}
            >
              <Heart
                className={`h-4 w-4 ${wishlisted ? 'fill-brand-700 text-brand-700' : ''}`}
                strokeWidth={1.6}
              />
            </motion.span>
          </motion.button>

          {/* Secondary Action: Quick-Size or Quick-Add Hover Tray */}
          {defaultVariant && inStock && (
            <div className="absolute inset-x-2.5 bottom-2.5 z-10 hidden translate-y-3 flex-col gap-1.5 rounded-lg bg-brand-900/95 p-2.5 opacity-0 shadow-lg backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
              {sizeOptions.length > 1 ? (
                <>
                  <span className="text-center text-[9px] font-semibold uppercase tracking-[0.18em] text-brand-200">
                    Quick Add Size
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {sizeOptions.map(([label, meta]) => (
                      <motion.button
                        key={label}
                        type="button"
                        disabled={!meta.inStock || addingVariantId === meta.variantId}
                        whileHover={meta.inStock ? { y: -1 } : undefined}
                        whileTap={meta.inStock ? { scaleX: 1.06, scaleY: 0.9 } : undefined}
                        transition={SNAPPY_SPRING}
                        onClick={(e) => handleQuickAdd(e, meta.variantId)}
                        className={`rounded-md py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                          meta.inStock
                            ? 'bg-white/10 text-white hover:bg-brand-300 hover:text-brand-900'
                            : 'cursor-not-allowed bg-white/5 text-white/30 line-through'
                        }`}
                      >
                        {addingVariantId === meta.variantId ? '…' : label}
                      </motion.button>
                    ))}
                  </div>
                </>
              ) : (
                <motion.button
                  type="button"
                  whileTap={{ scaleX: 1.03, scaleY: 0.94 }}
                  transition={SNAPPY_SPRING}
                  onClick={(e) => handleQuickAdd(e)}
                  disabled={!!addingVariantId}
                  className="flex items-center justify-center gap-1.5 rounded-md py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  {addingVariantId ? 'Adding...' : 'Quick Add'}
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* Follow-through metadata settle */}
        <div className="mt-2.5 flex flex-1 flex-col justify-between space-y-1 sm:mt-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              {product.category && (
                <p className="truncate text-[10px] uppercase tracking-[0.12em] text-ink-muted sm:text-[11px]">
                  {product.category.name}
                </p>
              )}
              {colorSwatches.length > 0 && (
                <div className="flex shrink-0 items-center gap-1" aria-label="Available colors">
                  {colorSwatches.map(([name, hex]) => (
                    <span
                      key={name}
                      title={name}
                      className="h-2.5 w-2.5 rounded-full border border-line-default transition-transform duration-200 group-hover:scale-110"
                      style={{ backgroundColor: hex || '#5C4A3A' }}
                    />
                  ))}
                </div>
              )}
            </div>
            <h3 className="mt-1 line-clamp-1 text-xs font-medium text-ink-primary transition-colors group-hover:text-brand-600 sm:text-sm">
              {product.title}
            </h3>
            {defaultVariant && (
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs sm:gap-2 sm:text-sm">
                <span className="font-semibold text-ink-primary">
                  {formatINR(defaultVariant.sellingPricePaise)}
                </span>
                {hasDiscount && (
                  <span className="text-[11px] text-ink-muted line-through sm:text-xs">
                    {formatINR(defaultVariant.mrpPaise)}
                  </span>
                )}
              </div>
            )}
          </div>
          {defaultVariant && inStock && (
            <motion.button
              type="button"
              whileTap={{ scaleX: 1.03, scaleY: 0.94 }}
              transition={SNAPPY_SPRING}
              onClick={(e) => handleQuickAdd(e)}
              disabled={!!addingVariantId}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border border-line-default bg-surface-primary py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-primary transition-colors active:bg-brand-900 active:text-white lg:hidden"
            >
              <ShoppingBag className="h-3 w-3" />
              {addingVariantId ? 'Adding...' : 'Quick Add'}
            </motion.button>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
