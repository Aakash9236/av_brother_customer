'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Truck, ShieldCheck, Heart, Ruler, Star, ZoomIn, Minus, Plus, Share2, ChevronRight } from 'lucide-react';
import { api, formatINR } from '@/lib/api';
import { BOUNCE_SPRING, LUXURY_EASE, SNAPPY_SPRING, useCartFlyStore } from '@/lib/motion';
import { useCartStore } from '@/store/cart';
import { useToastStore } from '@/store/toast';
import { ProductCard, ProductCardData } from '@/components/ProductCard';
import { PdpReviewsSection, PdpReviewItem } from '@/components/pdp/PdpReviewsSection';
import { PdpQnASection } from '@/components/pdp/PdpQnASection';
import { PdpBundleSection } from '@/components/pdp/PdpBundleSection';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface VariantAttr {
  attribute: { id: string; name: string; slug: string; type: string };
  attributeValue: { id: string; value: string; colorHex: string | null };
}

interface Variant {
  id: string;
  sku: string;
  title: string;
  mrpPaise: number;
  sellingPricePaise: number;
  inventory: { quantityAvailable: number } | null;
  attributes: VariantAttr[];
}

interface ReviewItem {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: { name: string };
}

interface ProductDetail {
  id: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  coverImageUrl: string | null;
  hsnCode?: string | null;
  fabric?: string | null;
  pattern?: string | null;
  sleeveLength?: string | null;
  neckType?: string | null;
  fit?: string | null;
  occasion?: string | null;
  washCare?: string | null;
  netQuantity?: string | null;
  countryOfOrigin?: string | null;
  averageRating?: number;
  reviewCount?: number;
  ratingBreakdown?: Record<string, number>;
  discountPercent?: number;
  freeDelivery?: boolean;
  freeShippingThresholdPaise?: number;
  category: { name: string; slug: string };
  images: { id: string; url: string; altText: string | null }[];
  variants: Variant[];
  reviews: ReviewItem[];
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useToastStore((s) => s.show);
  const launchFly = useCartFlyStore((s) => s.launchFly);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [alertEmail, setAlertEmail] = useState('');
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<{ serviceable: boolean; estimatedDays?: string } | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  useEffect(() => {
    try {
      const savedPin = localStorage.getItem('av_delivery_pincode');
      if (savedPin && /^\d{6}$/.test(savedPin)) {
        setPincode(savedPin);
        api
          .get<{ data: { serviceable: boolean; estimatedDays?: string } }>(
            `/shipping/serviceability?pincode=${savedPin}`,
          )
          .then((res) => setPincodeStatus(res.data.data))
          .catch(() => {});
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      showToast('Enter a valid 6-digit Indian pincode', 'error');
      return;
    }
    setCheckingPin(true);
    try {
      const res = await api.get<{ data: { serviceable: boolean; estimatedDays?: string } }>(
        `/shipping/serviceability?pincode=${pincode.trim()}`,
      );
      setPincodeStatus(res.data.data);
    } catch {
      setPincodeStatus({ serviceable: true, estimatedDays: '3–5 business days' });
    } finally {
      setCheckingPin(false);
    }
  };

  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['product-detail', slug],
    queryFn: async () => {
      const res = await api.get<{ data: ProductDetail }>(`/products/${slug}`);
      return res.data.data;
    },
    retry: 2,
  });

  const { data: related } = useQuery({
    queryKey: ['product-related', slug],
    queryFn: async () => {
      const res = await api.get<{ data: ProductCardData[] }>(`/products/${slug}/related`);
      return res.data.data;
    },
  });

  const subscribeBackInStock = useMutation({
    mutationFn: async () => {
      if (!product) return;
      return api.post('/notifications/back-in-stock', {
        productId: product.id,
        variantId: activeVariant?.id,
        email: alertEmail,
      });
    },
    onSuccess: () => {
      setAlertEmail('');
      showToast('We will notify you as soon as this piece restocks.', 'success');
    },
    onError: () => showToast('Please sign in to subscribe to restock alerts.', 'error'),
  });

  if (isLoading) {
    return (
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 py-12 lg:grid-cols-12">
        <div className="aspect-[3/4] animate-pulse rounded-xl bg-surface-secondary lg:col-span-7" />
        <div className="space-y-4 lg:col-span-5">
          <div className="h-8 w-3/4 animate-pulse rounded-md bg-surface-secondary" />
          <div className="h-6 w-1/3 animate-pulse rounded-md bg-surface-secondary" />
          <div className="h-32 w-full animate-pulse rounded-xl bg-surface-secondary" />
        </div>
      </div>
    );
  }

  if (isError && !product) {
    const status = (error as { response?: { status?: number } } | null)?.response?.status;
    if (status === 404) {
      return (
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h1 className="font-display text-2xl font-semibold text-ink-primary">Product not found</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            This garment may have moved or is no longer listed in the seasonal edit.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-xl bg-brand-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-900"
          >
            Browse Collection
          </Link>
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-primary">Unable to load product</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          We had trouble connecting to the catalog right now.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-xl bg-brand-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-900"
          >
            Retry
          </button>
          <Link
            href="/products"
            className="rounded-xl border border-line-subtle bg-surface-card px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-primary hover:border-brand-400"
          >
            All Garments
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-primary">Product not found</h1>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-brand-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-900"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  const gallery = [
    ...(product.coverImageUrl ? [{ id: 'cover', url: product.coverImageUrl, altText: product.title }] : []),
    ...(product.images ?? []).filter((i) => i.url !== product.coverImageUrl),
  ];
  const displayedImage = activeImage || gallery[0]?.url || null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const getAttrVal = (variant: Variant, attrSlug: string) =>
    variant.attributes.find((a) => a.attribute.slug === attrSlug)?.attributeValue;

  const uniqueColors: { value: string; colorHex: string | null }[] = [];
  const seenColorSet = new Set<string>();
  const uniqueSizes: string[] = [];
  const seenSizeSet = new Set<string>();

  product.variants.forEach((v) => {
    const col = getAttrVal(v, 'color');
    if (col && !seenColorSet.has(col.value)) {
      seenColorSet.add(col.value);
      uniqueColors.push({ value: col.value, colorHex: col.colorHex });
    }
    const sz = getAttrVal(v, 'size');
    if (sz && !seenSizeSet.has(sz.value)) {
      seenSizeSet.add(sz.value);
      uniqueSizes.push(sz.value);
    }
  });

  const hasGroupedAttributes = uniqueColors.length > 0 && uniqueSizes.length > 0;
  const activeColor = activeVariant ? getAttrVal(activeVariant, 'color')?.value : undefined;
  const activeSize = activeVariant ? getAttrVal(activeVariant, 'size')?.value : undefined;

  const available = activeVariant?.inventory?.quantityAvailable ?? 0;
  const hasDiscount = activeVariant && activeVariant.sellingPricePaise < activeVariant.mrpPaise;

  const handleAddToCart = async (goCheckout = false, triggerEl?: HTMLElement | null) => {
    if (!activeVariant) return;
    setAdding(true);
    try {
      await addItem(activeVariant.id, qty);
      if (!goCheckout) {
        launchFly(triggerEl ?? null, displayedImage);
      }
      showToast(`${qty > 1 ? `${qty} × ` : ''}${product.title} added to bag`, 'success');
      if (goCheckout) router.push('/checkout');
    } catch {
      showToast('Could not add item to bag', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({ title: product.title, url: shareUrl });
      } else {
        await navigator.clipboard?.writeText(shareUrl);
        showToast('Product link copied to clipboard', 'success');
      }
    } catch {
      // ignore cancelled share
    }
  };

  const handleWishlist = async () => {
    try {
      await api.post('/wishlist', { productId: product.id });
      showToast('Saved to wishlist', 'success');
    } catch {
      showToast('Sign in to save items to your wishlist', 'error');
    }
  };

  const activeImgIdx = Math.max(
    0,
    gallery.findIndex((g) => g.url === displayedImage),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 sm:py-10 lg:px-8 lg:pb-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
        <Link href="/" className="hover:text-brand-700">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-brand-700">
          {product.category.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-medium text-ink-primary">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Image Gallery */}
        <div className="lg:col-span-7">
          <div
            onClick={() => displayedImage && setZoomOpen(true)}
            className="group relative aspect-[3/4] w-full cursor-zoom-in overflow-hidden rounded-2xl border border-line-subtle bg-surface-secondary shadow-sm"
          >
            {displayedImage ? (
              <AnimatePresence mode="wait">
                <motion.img
                  key={displayedImage}
                  initial={{ opacity: 0.4, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.4 }}
                  transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  src={displayedImage}
                  alt={product.title}
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
              </AnimatePresence>
            ) : (
              <div className="flex h-full items-center justify-center font-display text-3xl text-ink-muted">AV</div>
            )}
            {gallery.length > 1 && (
              <span className="av-glass-surface absolute left-4 top-4 rounded-full border border-white/80 px-3 py-1 font-mono text-[11px] font-semibold text-ink-primary shadow-xs">
                {activeImgIdx + 1} / {gallery.length}
              </span>
            )}
            {displayedImage && (
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-primary/95 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-primary shadow-sm backdrop-blur-sm">
                <ZoomIn className="h-3.5 w-3.5" /> Zoom
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {gallery.map((img) => (
                <motion.button
                  key={img.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SNAPPY_SPRING}
                  onClick={() => setActiveImage(img.url)}
                  className={`aspect-[3/4] overflow-hidden rounded-lg border bg-surface-secondary transition-[border-color,opacity,box-shadow] ${
                    displayedImage === img.url ? 'border-brand-700 ring-2 ring-brand-700/20' : 'border-line-subtle opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={img.altText || product.title} className="h-full w-full object-cover" />
                </motion.button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">{product.category.name}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary">{product.title}</h1>

          {((product.averageRating ?? 0) > 0 || product.freeDelivery) && (
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {(product.averageRating ?? 0) > 0 && (
                <a
                  href="#reviews-section"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <span>{product.averageRating!.toFixed(1)}</span>
                  <Star className="h-3.5 w-3.5 fill-peach-300 text-peach-300" />
                  <span className="border-l border-white/30 pl-1.5 font-normal">
                    {product.reviewCount ?? product.reviews?.length ?? 0} Ratings
                  </span>
                </a>
              )}
              {(product.freeDelivery ||
                (activeVariant &&
                  activeVariant.sellingPricePaise >= (product.freeShippingThresholdPaise ?? 99900))) && (
                <span className="rounded-lg border border-brand-200/80 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                  Free Delivery
                </span>
              )}
            </div>
          )}

          {activeVariant && (
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-semibold text-ink-primary">
                {formatINR(activeVariant.sellingPricePaise)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-ink-muted line-through">
                    {formatINR(activeVariant.mrpPaise)}
                  </span>
                  <span className="text-xs font-semibold text-peach-600">
                    {Math.round(
                      ((activeVariant.mrpPaise - activeVariant.sellingPricePaise) /
                        activeVariant.mrpPaise) *
                        100,
                    )}
                    % OFF
                  </span>
                </>
              )}
              <span className="text-xs text-ink-muted">Inclusive of all taxes</span>
            </div>
          )}

          {product.shortDescription && (
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">{product.shortDescription}</p>
          )}

          {/* Variant Selector */}
          <div className="mt-8">
            {hasGroupedAttributes ? (
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-primary">
                      Color: <span className="text-brand-700">{activeColor || 'Select'}</span>
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2.5">
                    {uniqueColors.map((col) => {
                      const isSelected = activeColor === col.value;
                      const colorVariants = product.variants.filter(
                        (v) => getAttrVal(v, 'color')?.value === col.value,
                      );
                      const anyInStock = colorVariants.some(
                        (v) => (v.inventory?.quantityAvailable ?? 0) > 0,
                      );
                      return (
                        <motion.button
                          key={col.value}
                          type="button"
                          whileHover={{ y: -1 }}
                          whileTap={{ scaleX: 1.04, scaleY: 0.93 }}
                          transition={SNAPPY_SPRING}
                          onClick={() => {
                            const exactMatch =
                              colorVariants.find(
                                (v) =>
                                  getAttrVal(v, 'size')?.value === activeSize &&
                                  (v.inventory?.quantityAvailable ?? 0) > 0,
                              ) ||
                              colorVariants.find((v) => getAttrVal(v, 'size')?.value === activeSize) ||
                              colorVariants.find((v) => (v.inventory?.quantityAvailable ?? 0) > 0) ||
                              colorVariants[0];
                            if (exactMatch) setSelectedVariantId(exactMatch.id);
                          }}
                          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                            isSelected
                              ? 'border-brand-700 bg-brand-700 text-white shadow-powderGlow'
                              : 'border-line-default bg-surface-card text-ink-primary hover:border-peach-400'
                          } ${!anyInStock ? 'opacity-55' : ''}`}
                        >
                          {col.colorHex && (
                            <span
                              className={`h-3.5 w-3.5 rounded-full border ${
                                isSelected ? 'border-white/50' : 'border-ink-primary/25'
                              }`}
                              style={{ backgroundColor: col.colorHex }}
                            />
                          )}
                          <span>{col.value}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-primary">
                      Size: <span className="text-brand-700">{activeSize || 'Select'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary underline hover:text-ink-primary"
                    >
                      <Ruler className="h-3.5 w-3.5" /> Size Guide
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {uniqueSizes.map((sz) => {
                      const matchedForColor = product.variants.find(
                        (v) =>
                          getAttrVal(v, 'size')?.value === sz &&
                          (!activeColor || getAttrVal(v, 'color')?.value === activeColor),
                      );
                      const fallbackVariant = product.variants.find(
                        (v) => getAttrVal(v, 'size')?.value === sz,
                      );
                      const targetVariant = matchedForColor ?? fallbackVariant;
                      const isSelected = activeSize === sz;
                      const outOfStock = !matchedForColor || (matchedForColor.inventory?.quantityAvailable ?? 0) <= 0;
                      return (
                        <motion.button
                          key={sz}
                          type="button"
                          whileHover={{ y: -1 }}
                          whileTap={{ scaleX: 1.04, scaleY: 0.93 }}
                          transition={SNAPPY_SPRING}
                          onClick={() => targetVariant && setSelectedVariantId(targetVariant.id)}
                          className={`min-w-[3.25rem] rounded-lg border px-4 py-2.5 text-center text-xs font-semibold transition-colors ${
                            isSelected
                              ? 'border-brand-700 bg-brand-700 text-white shadow-powderGlow'
                              : 'border-line-default bg-surface-card text-ink-primary hover:border-peach-400'
                          } ${outOfStock ? 'opacity-45 line-through' : ''}`}
                        >
                          {sz}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-primary">
                    Variant: {activeVariant?.title}
                  </label>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-xs text-ink-secondary underline hover:text-ink-primary"
                  >
                    <Ruler className="h-3.5 w-3.5" /> Size Guide
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === activeVariant?.id;
                    const outOfStock = (variant.inventory?.quantityAvailable ?? 0) <= 0;
                    const colorAttr = variant.attributes.find((a) => a.attribute.slug === 'color');
                    return (
                      <motion.button
                        key={variant.id}
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scaleX: 1.04, scaleY: 0.93 }}
                        transition={SNAPPY_SPRING}
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`relative inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition-colors ${
                          isSelected
                            ? 'border-brand-700 bg-brand-700 text-white shadow-powderGlow'
                            : 'border-line-default bg-surface-card text-ink-primary hover:border-peach-400'
                        } ${outOfStock ? 'opacity-50 line-through' : ''}`}
                      >
                        {colorAttr?.attributeValue.colorHex && (
                          <span
                            className={`h-3 w-3 rounded-full border ${
                              isSelected ? 'border-white/50' : 'border-ink-primary/25'
                            }`}
                            style={{ backgroundColor: colorAttr.attributeValue.colorHex }}
                          />
                        )}
                        {variant.title}
                      </motion.button>
                    );
                  })}
                </div>
              </>
            )}
            {activeVariant && (
              <p className="mt-2.5 font-mono text-[11px] text-ink-muted">
                SKU: {activeVariant.sku} ·{' '}
                {available > 0 ? (
                  <span className={available <= 5 ? 'font-semibold text-peach-600' : ''}>
                    {available <= 5 ? `Only ${available} left` : `${available} in stock`}
                  </span>
                ) : (
                  <span className="font-semibold text-red-700">Out of stock</span>
                )}
              </p>
            )}
          </div>

          {/* Primary Actions */}
          <div className="mt-8 space-y-3">
            {available > 0 ? (
              <>
                <div className="flex flex-wrap gap-2.5 sm:flex-nowrap">
                  <div className="inline-flex min-h-[48px] items-center rounded-xl border border-line-default bg-surface-card px-1">
                    <button
                      type="button"
                      onClick={() => setQty((c) => Math.max(1, c - 1))}
                      disabled={qty <= 1}
                      aria-label="Decrease quantity"
                      className="rounded-lg p-2.5 text-ink-secondary transition-colors hover:text-ink-primary disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center font-mono text-xs font-semibold text-ink-primary">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((c) => Math.min(Math.max(1, available), c + 1))}
                      disabled={qty >= available}
                      aria-label="Increase quantity"
                      className="rounded-lg p-2.5 text-ink-secondary transition-colors hover:text-ink-primary disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Button
                    onClick={(e) => handleAddToCart(false, e.currentTarget)}
                    loading={adding}
                    disabled={!activeVariant}
                    className="flex-1"
                    size="lg"
                  >
                    Add to Bag
                  </Button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scaleX: 1.12, scaleY: 0.88 }}
                    transition={BOUNCE_SPRING}
                    onClick={handleWishlist}
                    aria-label="Save to Wishlist"
                    className="flex min-h-[48px] w-12 items-center justify-center rounded-xl border border-line-default bg-surface-card text-ink-primary transition-colors hover:border-peach-400 hover:text-peach-600"
                  >
                    <Heart className="h-5 w-5" strokeWidth={1.5} />
                  </motion.button>
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share product link"
                    className="flex min-h-[48px] w-12 items-center justify-center rounded-xl border border-line-default bg-surface-card text-ink-primary transition-colors hover:border-brand-400 hover:text-brand-700"
                  >
                    <Share2 className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => handleAddToCart(true)}
                  disabled={adding || !activeVariant}
                  className="w-full"
                  size="lg"
                >
                  Buy Now
                </Button>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  subscribeBackInStock.mutate();
                }}
                className="space-y-2 rounded-xl border border-line-default bg-surface-secondary p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-primary">
                  Notify Me When Back In Stock
                </p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 rounded-md border border-line-default bg-white px-3 py-2 text-xs"
                  />
                  <Button type="submit" size="sm" loading={subscribeBackInStock.isPending}>
                    Notify
                  </Button>
                </div>
              </form>
            )}
          </div>

          <div className="mt-8 space-y-3 border-t border-line-subtle pt-6 text-xs text-ink-secondary">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-brand-600" />
              <span>Complimentary shipping on orders above ₹999</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-brand-600" />
              <span>7-day easy returns &amp; exchanges</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              <span>100% authentic VastraVita craftsmanship · Heritage Since 2011</span>
            </div>
          </div>

          {/* Pincode Delivery Estimator */}
          <form onSubmit={handleCheckPincode} className="mt-6 rounded-2xl border border-line-subtle bg-surface-card p-4 shadow-xs">
            <label htmlFor="pdp-pincode" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-primary">
              Check Delivery Availability
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="pdp-pincode"
                name="pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit pincode (e.g. 400001)"
                className="flex-1 rounded-lg border border-line-default bg-surface-primary px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
              />
              <Button type="submit" size="sm" variant="outline" loading={checkingPin}>
                Check
              </Button>
            </div>
            {pincodeStatus && (
              <p className={`mt-2 text-xs font-medium ${pincodeStatus.serviceable ? 'text-brand-600' : 'text-peach-600'}`}>
                {pincodeStatus.serviceable
                  ? `Deliverable · Estimated arrival in ${pincodeStatus.estimatedDays || '3–5 business days'}`
                  : 'Currently unserviceable at this pincode.'}
              </p>
            )}
          </form>

          {/* Garment Specifications (Meesho-style Clothing Highlights) */}
          {(product.fabric ||
            product.pattern ||
            product.sleeveLength ||
            product.neckType ||
            product.fit ||
            product.occasion ||
            product.netQuantity ||
            product.countryOfOrigin) && (
            <div className="mt-6 rounded-2xl border border-line-subtle bg-surface-card p-5 shadow-xs">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                Product Highlights &amp; Specifications
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
                {[
                  { label: 'Fabric', value: product.fabric },
                  { label: 'Pattern / Print', value: product.pattern },
                  { label: 'Fit / Shape', value: product.fit },
                  { label: 'Sleeve Length', value: product.sleeveLength },
                  { label: 'Neck / Collar', value: product.neckType },
                  { label: 'Occasion', value: product.occasion },
                  { label: 'Net Quantity', value: product.netQuantity },
                  { label: 'Country of Origin', value: product.countryOfOrigin },
                ]
                  .filter((row) => Boolean(row.value))
                  .map((row) => (
                    <div key={row.label} className="border-b border-line-subtle/70 pb-2">
                      <dt className="text-[11px] uppercase tracking-wider text-ink-muted">{row.label}</dt>
                      <dd className="mt-0.5 font-medium text-ink-primary">{row.value}</dd>
                    </div>
                  ))}
              </dl>
              {product.washCare && (
                <div className="mt-3 text-xs text-ink-secondary">
                  <span className="font-semibold text-ink-primary">Wash &amp; Care: </span>
                  {product.washCare}
                </div>
              )}
            </div>
          )}

          {/* Apparel Care & Details */}
          <div className="mt-6 divide-y divide-line-subtle border-y border-line-subtle">
            {product.description && (
              <details open className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-ink-primary">
                  Garment Details
                  <span className="text-ink-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <div
                  className="mt-3 text-sm leading-relaxed text-ink-secondary [&_p]:mb-2.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1.5 [&_strong]:font-semibold [&_strong]:text-ink-primary"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </details>
            )}
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-ink-primary">
                Sizing &amp; Garment Longevity
                <span className="text-ink-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                <li>• Patterned true to Indian &amp; EU chest/waist measurements; check our Size Guide if between sizes.</li>
                <li>• Steam press inside-out on low heat and rest tailored pieces on sculpted cedar or wide hangers.</li>
                <li>• Avoid tumble drying or chlorine bleach to preserve dye fastness and seam tension.</li>
              </ul>
            </details>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Add-to-Bag Bar */}
      {activeVariant && available > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-line-subtle bg-surface-primary/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div>
            <p className="line-clamp-1 text-xs font-medium text-ink-primary">{product.title}</p>
            <p className="text-sm font-semibold text-ink-primary">{formatINR(activeVariant.sellingPricePaise)}</p>
          </div>
          <Button onClick={(e) => handleAddToCart(false, e.currentTarget)} loading={adding} size="sm">
            Add to Bag
          </Button>
        </div>
      )}

      {/* Customer Reviews (Verified Buyer Photos + Helpful Votes) */}
      <div id="reviews-section">
        <PdpReviewsSection
          productId={product.id}
          slug={product.slug}
          initialReviews={(product.reviews as unknown as PdpReviewItem[]) ?? []}
          averageRating={product.averageRating ?? 0}
        />
      </div>

      {/* Customer Questions & Answers */}
      <PdpQnASection productId={product.id} slug={product.slug} />

      {/* Complete the Look / Frequently Bought Together */}
      <PdpBundleSection slug={product.slug} />

      {/* Related Products */}
      {related && related.length > 0 && (
        <section className="mt-20 border-t border-line-subtle pt-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Complete the Look</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink-primary">You May Also Like</h2>
          <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Lightbox Modal */}
      <Modal open={zoomOpen} onClose={() => setZoomOpen(false)} title={product.title} maxWidth="max-w-3xl">
        {displayedImage && (
          <img src={displayedImage} alt={product.title} className="max-h-[75vh] w-full rounded-lg object-contain" />
        )}
      </Modal>

      {/* Size Guide Modal */}
      <Modal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} title="VastraVita Size Guide">
        <div className="overflow-x-auto text-xs">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-line-default bg-surface-secondary">
                <th className="p-2.5">Size</th>
                <th className="p-2.5">Chest (in)</th>
                <th className="p-2.5">Waist (in)</th>
                <th className="p-2.5">Shoulder (in)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {[
                ['XS', '36', '28–29', '16.5'],
                ['S', '38', '30–31', '17.2'],
                ['M', '40', '32–33', '18.0'],
                ['L', '42', '34–35', '18.8'],
                ['XL', '44', '36–37', '19.5'],
                ['XXL', '46', '38–40', '20.2'],
              ].map((row) => (
                <tr key={row[0]}>
                  <td className="p-2.5 font-semibold">{row[0]}</td>
                  <td className="p-2.5">{row[1]}</td>
                  <td className="p-2.5">{row[2]}</td>
                  <td className="p-2.5">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}
