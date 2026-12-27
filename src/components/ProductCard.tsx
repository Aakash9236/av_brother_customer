'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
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
  fabric?: string | null;
  fit?: string | null;
  pattern?: string | null;
  occasion?: string | null;
  averageRating?: number;
  reviewCount?: number;
  discountPercent?: number;
  freeDelivery?: boolean;
  category?: { name: string; slug: string };
  images?: { url: string; altText?: string | null }[];
  variants?: ProductCardVariant[];
}

export function ProductCard({ product, priority = false }: { product: ProductCardData; priority?: boolean }) {
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [hasHovered, setHasHovered] = useState(false);

  const defaultVariant = useMemo(() => {
    if (selectedColor && product.variants?.length) {
      const colorMatch = product.variants.find((v) =>
        v.attributes?.some(
          (a) => a.attribute.slug === 'color' && a.attributeValue.value === selectedColor,
        ),
      );
      if (colorMatch) return colorMatch;
    }
    return product.variants?.[0];
  }, [product.variants, selectedColor]);

  const computedDiscount =
    defaultVariant && defaultVariant.sellingPricePaise < defaultVariant.mrpPaise
      ? Math.round(
          ((defaultVariant.mrpPaise - defaultVariant.sellingPricePaise) / defaultVariant.mrpPaise) *
            100,
        )
      : product.discountPercent ?? 0;
  const discountPct = computedDiscount;
  const hasDiscount = discountPct > 0 && Boolean(defaultVariant);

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

  // Interactive color swatches from variants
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

  // Quick-size pills (preferring variants matching selectedColor and preferring in-stock variants per size)
  const sizeOptions = useMemo(() => {
    const seen = new Map<string, { variantId: string; inStock: boolean }>();
    const variantsPool = selectedColor
      ? [
          ...(product.variants ?? []).filter((v) =>
            v.attributes?.some(
              (a) => a.attribute.slug === 'color' && a.attributeValue.value === selectedColor,
            ),
          ),
          ...(product.variants ?? []),
        ]
      : product.variants ?? [];

    variantsPool.forEach((v) => {
      const size = v.attributes?.find((a) => a.attribute.slug === 'size')?.attributeValue.value;
      const label = size || v.title?.split('/')[0]?.trim();
      const stockOk = (v.inventory?.quantityAvailable ?? 1) > 0;
      if (label) {
        const existing = seen.get(label);
        if (!existing || (!existing.inStock && stockOk)) {
          seen.set(label, { variantId: v.id, inStock: stockOk });
        }
      }
    });
    return Array.from(seen.entries()).slice(0, 4);
  }, [product.variants, selectedColor]);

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
  const stockQty = defaultVariant?.inventory?.quantityAvailable ?? 10;
  const lowStock = inStock && stockQty <= 5;

  return (
    <div className="h-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1">
      <Link
        href={`/products/${product.slug}`}
        onMouseEnter={() => {
          if (!hasHovered) setHasHovered(true);
        }}
        className="group flex h-full flex-col rounded-2xl border border-line-subtle bg-surface-card p-2.5 shadow-xs transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brand-300 hover:shadow-atelier sm:p-3"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-surface-secondary">
          {product.coverImageUrl ? (
            <>
              <Image
                src={product.coverImageUrl}
                alt={product.title}
                fill
                priority={priority}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`object-cover transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  hoverImageUrl && hasHovered
                    ? 'group-hover:scale-105 group-hover:opacity-0'
                    : 'group-hover:scale-105'
                }`}
              />
              {hoverImageUrl && hasHovered && (
                <Image
                  src={hoverImageUrl}
                  alt={`${product.title} alternate view`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover opacity-0 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display text-2xl tracking-[0.2em] text-ink-muted">
              AV
            </div>
          )}

          {/* Staging the Focus: clean scrim without transparent-grey dip */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#122030]/30 via-[#122030]/0 to-[#122030]/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className="absolute left-2.5 top-2.5 z-10 flex flex-col gap-1.5">
            {hasDiscount && (
              <span className="rounded-lg bg-peach-300 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-900 shadow-xs">
                -{discountPct}%
              </span>
            )}
            {product.isNewArrival && !hasDiscount && (
              <span className="rounded-lg border border-brand-200/90 bg-brand-100/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-800 shadow-xs backdrop-blur-sm">
                New
              </span>
            )}
            {lowStock && (
              <span className="rounded-lg border border-peach-300/80 bg-[#FDFCFF]/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-peach-700 shadow-xs backdrop-blur-sm">
                Only {stockQty} left
              </span>
            )}
          </div>

          {/* Wishlist Heart: Squash & Stretch + Warm Sunset Peach Burst Feedback */}
          <motion.button
            type="button"
            onClick={handleWishlist}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scaleX: 1.15, scaleY: 0.85 }}
            transition={BOUNCE_SPRING}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-line-subtle bg-surface-card/95 text-ink-primary shadow-sm backdrop-blur-sm"
          >
            {wishlistBurstKey > 0 && wishlisted && (
              <motion.span
                key={wishlistBurstKey}
                initial={{ scale: 0.5, opacity: 0.8 }}
                animate={{ scale: 1.9, opacity: 0 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#EC8C67]"
              />
            )}
            <motion.span
              key={wishlisted ? 'wish-on' : 'wish-off'}
              initial={wishlisted ? { scale: 0.7 } : false}
              animate={{ scale: wishlisted ? [0.7, 1.3, 1] : 1 }}
              transition={BOUNCE_SPRING}
            >
              <Heart
                className={`h-4 w-4 ${wishlisted ? 'fill-peach-500 text-peach-500' : ''}`}
                strokeWidth={1.6}
              />
            </motion.span>
          </motion.button>

          {/* Secondary Action: Frosted Soft Lavender & Powder Glass Quick-Add Dock */}
          {defaultVariant && inStock && (
            <div className="av-glass-surface absolute inset-x-2.5 bottom-2.5 z-10 hidden translate-y-3 flex-col gap-1.5 rounded-xl border border-white/85 p-2.5 opacity-0 shadow-atelier transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
              {sizeOptions.length > 1 ? (
                <>
                  <span className="text-center text-[9px] font-semibold uppercase tracking-[0.18em] text-brand-700">
                    Quick Add{selectedColor ? ` · ${selectedColor}` : ' Size'}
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
                        className={`rounded-lg py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                          meta.inStock
                            ? 'bg-brand-700/10 text-ink-primary hover:bg-peach-300 hover:text-brand-900'
                            : 'cursor-not-allowed bg-surface-secondary/60 text-ink-muted/50 line-through'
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
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-brand-700 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-brand-900"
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
                <p className="truncate text-[10px] font-medium uppercase tracking-[0.12em] text-brand-600 sm:text-[11px]">
                  {product.category.name}
                </p>
              )}
              {colorSwatches.length > 0 && (
                <div className="flex shrink-0 items-center gap-1" aria-label="Available colors">
                  {colorSwatches.map(([name, hex]) => {
                    const isPicked = selectedColor === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        title={name}
                        aria-label={`Select color ${name}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedColor((cur) => (cur === name ? null : name));
                        }}
                        className={`h-3 w-3 rounded-full border transition-transform duration-200 hover:scale-125 ${
                          isPicked ? 'scale-125 border-brand-700 ring-1 ring-peach-400' : 'border-line-default'
                        }`}
                        style={{ backgroundColor: hex || '#4B5A6E' }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
            <h3 className="mt-1 line-clamp-1 text-xs font-medium text-ink-primary transition-colors group-hover:text-peach-600 sm:text-sm">
              {product.title}
            </h3>
            {(product.fabric || product.fit) && (
              <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-muted">
                {[product.fabric, product.fit].filter(Boolean).join(' · ')}
              </p>
            )}
            {defaultVariant && (
              <div className="mt-1 flex flex-wrap items-baseline gap-1.5 text-xs sm:gap-2 sm:text-sm">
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
            {((product.averageRating ?? 0) > 0 || product.freeDelivery) && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {(product.averageRating ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {product.averageRating!.toFixed(1)}
                    <Star className="h-2.5 w-2.5 fill-peach-300 text-peach-300" />
                    {(product.reviewCount ?? 0) > 0 && (
                      <span className="font-normal text-brand-100">({product.reviewCount})</span>
                    )}
                  </span>
                )}
                {product.freeDelivery && (
                  <span className="rounded-full border border-brand-200/70 bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
                    Free Delivery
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
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-line-default bg-surface-primary py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-primary transition-colors active:bg-brand-900 active:text-white lg:hidden"
            >
              <ShoppingBag className="h-3 w-3" />
              {addingVariantId ? 'Adding...' : 'Quick Add'}
            </motion.button>
          )}
        </div>
      </Link>
    </div>
  );
}
