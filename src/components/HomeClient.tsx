'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, Truck, ShieldCheck, RefreshCw, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { LUXURY_EASE, SNAPPY_SPRING } from '@/lib/motion';
import { useStoreProfile, type StoreProfile } from '@/lib/useStoreProfile';
import { ProductCard, ProductCardData } from '@/components/ProductCard';
import { ProductCardSkeleton, CountryHeritageBadge } from '@/components/av-ui';
import {
  AnimatedDisplayHeading,
  AnimatedEditorialText,
  AnimatedSectionHeading,
} from '@/components/LuxuryText';
import { HeroSilkCanvas, AtelierPrismCanvas } from '@/components/three/ThreeShowcase';

export interface HomepageSection {
  id: string;
  type:
    | 'HERO_BANNER'
    | 'PROMO_BANNER'
    | 'FEATURED_CATEGORIES'
    | 'FEATURED_PRODUCTS'
    | 'NEW_ARRIVALS'
    | 'TRENDING'
    | 'COLLECTION_SPOTLIGHT'
    | 'CUSTOM_HTML';
  title: string | null;
  subtitle: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  imageUrl: string | null;
  customHtml?: string | null;
  products?: { product: ProductCardData }[];
  categories?: { category: { id: string; name: string; slug: string; imageUrl?: string | null } }[];
}

const DEFAULT_CATEGORIES = [
  {
    title: 'Menswear',
    slug: 'men',
    img: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&q=80',
  },
  {
    title: 'Womenswear',
    slug: 'women',
    img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80',
  },
  {
    title: 'Kids & Essentials',
    slug: 'kids',
    img: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&q=80',
  },
];

const HERO_CRAFT_PILLS = [
  'Hand-Finished Details',
  'Curated Natural Fabrics',
  'True-to-Size Fit',
];

const LEGACY_HERO_SUBTITLE =
  'architectural silhouettes crafted in heavyweight organic cotton & brushed wool.';

const DEFAULT_HERO_SUBTITLE =
  'Architectural silhouettes tailored across everyday essentials, seasonal layers, and festive edits.';

/**
 * Cleans hero headlines so redundant brand prefixes (already shown in the header & badge)
 * don't clutter the H1, and keeps slash-paired words ("Autumn / Winter") on one line.
 */
function formatHeroDisplayTitle(raw?: string | null): string {
  const base = (raw || 'Autumn / Winter Collection').trim();
  const withoutBrandPrefix = base.replace(/^vastravita\s*[—–\-|:]\s*/i, '').trim() || base;
  return withoutBrandPrefix.replace(/\s+\/\s+/g, ' /\u00A0');
}

function formatHeroDisplaySubtitle(raw?: string | null): string {
  const clean = (raw || '').trim();
  if (!clean || clean.toLowerCase() === LEGACY_HERO_SUBTITLE) {
    return DEFAULT_HERO_SUBTITLE;
  }
  return clean;
}

export interface HomeClientProps {
  initialSections?: HomepageSection[];
  initialNewArrivals?: ProductCardData[];
  initialFeatured?: ProductCardData[];
  initialBestSellers?: ProductCardData[];
  initialProfile?: StoreProfile;
  initialFetchedAt?: number;
}

export function HomeClient({
  initialSections,
  initialNewArrivals,
  initialFeatured,
  initialBestSellers,
  initialProfile,
  initialFetchedAt,
}: HomeClientProps) {
  const profile = useStoreProfile(initialProfile);
  const hasInitialSections = Boolean(initialSections && initialSections.length > 0);
  const hasInitialNew = Boolean(initialNewArrivals && initialNewArrivals.length > 0);
  const hasInitialFeatured = Boolean(initialFeatured && initialFeatured.length > 0);
  const hasInitialBest = Boolean(initialBestSellers && initialBestSellers.length > 0);

  const { data: sections } = useQuery({
    queryKey: ['cms-homepage'],
    queryFn: async () => {
      const res = await api.get<{ data: HomepageSection[] }>('/cms/homepage');
      return res.data.data;
    },
    initialData: hasInitialSections ? initialSections : undefined,
    initialDataUpdatedAt: hasInitialSections ? initialFetchedAt : undefined,
    retry: 3,
    refetchOnWindowFocus: (query) => query.state.status === 'error',
  });

  const {
    data: newArrivals,
    isLoading: loadingNew,
    isFetching: fetchingNew,
    refetch: refetchNew,
  } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: async () => {
      const res = await api.get<{ data: ProductCardData[] }>('/products/new-arrivals?limit=4');
      return res.data.data;
    },
    initialData: hasInitialNew ? initialNewArrivals : undefined,
    initialDataUpdatedAt: hasInitialNew ? initialFetchedAt : undefined,
    retry: 3,
    retryDelay: (attempt) => Math.min(800 * 2 ** attempt, 4000),
    refetchOnWindowFocus: (query) => query.state.status === 'error',
  });

  const { data: featured } = useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const res = await api.get<{ data: ProductCardData[] }>('/products/featured?limit=4');
      return res.data.data;
    },
    initialData: hasInitialFeatured ? initialFeatured : undefined,
    initialDataUpdatedAt: hasInitialFeatured ? initialFetchedAt : undefined,
    retry: 3,
    refetchOnWindowFocus: (query) => query.state.status === 'error',
  });

  const {
    data: bestSellers,
    isLoading: loadingBest,
    isFetching: fetchingBest,
    refetch: refetchBest,
  } = useQuery({
    queryKey: ['best-sellers'],
    queryFn: async () => {
      const res = await api.get<{ data: ProductCardData[] }>('/products/best-sellers?limit=4');
      return res.data.data;
    },
    initialData: hasInitialBest ? initialBestSellers : undefined,
    initialDataUpdatedAt: hasInitialBest ? initialFetchedAt : undefined,
    retry: 3,
    retryDelay: (attempt) => Math.min(800 * 2 ** attempt, 4000),
    refetchOnWindowFocus: (query) => query.state.status === 'error',
  });

  const hero = sections?.find((s) => s.type === 'HERO_BANNER') ?? {
    id: 'fallback-hero',
    type: 'HERO_BANNER' as const,
    title: 'Autumn / Winter Collection',
    subtitle: DEFAULT_HERO_SUBTITLE,
    ctaText: 'Explore Collection',
    ctaLink: '/products',
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=85',
  };

  const heroDisplayTitle = formatHeroDisplayTitle(hero.title);
  const heroDisplaySubtitle = formatHeroDisplaySubtitle(hero.subtitle);

  const extraCmsSections = sections?.filter((s) => s.type !== 'HERO_BANNER') ?? [];
  const hasCmsCategories = extraCmsSections.some((s) => s.type === 'FEATURED_CATEGORIES');
  const hasCmsNewArrivals = extraCmsSections.some((s) => s.type === 'NEW_ARRIVALS');

  return (
    <div>
      {/* Hero Banner — Compact Above-the-Fold Editorial Grid + 3D Silk Backdrop */}
      <section className="relative overflow-hidden border-b border-line-subtle av-aurora-band">
        <div className="pointer-events-none absolute inset-0">
          <HeroSilkCanvas className="h-full w-full opacity-90" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#E6EDF7]/30 lg:bg-gradient-to-r lg:from-[#E1EAF5]/68 lg:via-[#E8EEF7]/28 lg:to-transparent"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-8">
          <div className="min-w-0 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.04, ease: LUXURY_EASE }}
              className="inline-flex flex-wrap items-center gap-2 rounded-full border border-brand-200/90 bg-surface-card/90 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-900 shadow-xs backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2 shrink-0 items-center justify-center" aria-hidden="true">
                <span className="animate-vv-beacon-ring absolute inset-0 rounded-full bg-peach-500" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-peach-500" />
              </span>
              <span className="animate-vv-wordmark-dark">VastraVita</span>
              <span className="text-brand-300">·</span>
              <span className="text-brand-700">Crafted in India · Est. 2011</span>
            </motion.div>

            <AnimatedDisplayHeading
              text={heroDisplayTitle}
              accentTailCount={1}
              className="mt-3 max-w-xl font-display text-4xl font-semibold leading-[1.08] tracking-[-0.015em] text-ink-primary sm:text-5xl lg:text-[3.35rem]"
            />

            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.58, delay: 0.2, ease: LUXURY_EASE }}
              aria-hidden="true"
              className="mt-3.5 h-[1.5px] w-20 origin-left rounded-full bg-gradient-to-r from-peach-500 via-brand-400 to-transparent"
            />

            <AnimatedEditorialText
              text={heroDisplaySubtitle}
              delay={0.24}
              className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-secondary sm:text-base"
            />

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.3, ease: LUXURY_EASE }}
              className="mt-5 flex flex-wrap items-center gap-3"
            >
              <motion.div whileHover={{ y: -2, transition: SNAPPY_SPRING }} whileTap={{ scaleX: 1.03, scaleY: 0.94 }}>
                <Link
                  href={hero.ctaLink || '/products'}
                  className="group/hero inline-flex items-center gap-2 rounded-xl bg-brand-700 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-inverse shadow-powderGlow transition-colors hover:bg-brand-900"
                >
                  {hero.ctaText || 'Explore Collection'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/hero:translate-x-1" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2, transition: SNAPPY_SPRING }} whileTap={{ scaleX: 1.03, scaleY: 0.94 }}>
                <Link
                  href="/products?newArrival=true"
                  className="inline-flex items-center gap-2 rounded-xl border border-peach-400/60 bg-peach-300 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-900 shadow-peachGlow transition-colors hover:bg-peach-200"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  New Arrivals
                </Link>
              </motion.div>
            </motion.div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {HERO_CRAFT_PILLS.map((pill, idx) => (
                <motion.span
                  key={pill}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: 0.36 + idx * 0.055, ease: LUXURY_EASE }}
                  className="av-glass-surface inline-flex items-center gap-1.5 rounded-full border border-line-subtle px-3 py-1 text-[11px] font-medium text-brand-800 shadow-xs transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span className="h-1 w-1 rounded-full bg-peach-500" aria-hidden="true" />
                  {pill}
                </motion.span>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.16, ease: LUXURY_EASE }}
            whileHover={{ y: -4, transition: SNAPPY_SPRING }}
            className="min-w-0 lg:col-span-5"
          >
            <div className="relative mx-auto max-w-[380px] rounded-2xl border border-white/85 bg-surface-card/90 p-2.5 shadow-atelier backdrop-blur-md">
              <div className="relative aspect-[5/6] overflow-hidden rounded-xl bg-surface-secondary">
                {hero.imageUrl ? (
                  <img
                    src={hero.imageUrl}
                    alt={heroDisplayTitle}
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-3xl text-ink-muted">
                    VastraVita
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#01265A]/45 via-[#01265A]/0 to-[#01265A]/0" />
                <div className="av-glass-surface absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-3 rounded-xl border border-white/90 px-3.5 py-2.5 text-ink-primary shadow-sm">
                  <div className="min-w-0 flex-1">
                    <CountryHeritageBadge
                      label="Crafted in India · Est. 2011"
                      theme="dark"
                      compact
                    />
                    <p className="mt-0.5 truncate font-display text-sm font-semibold text-brand-900">
                      Seasonal Atelier Edit
                    </p>
                  </div>
                  <Link
                    href={hero.ctaLink || '/products'}
                    className="shrink-0 rounded-lg bg-brand-700 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-brand-900"
                  >
                    Shop
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust & Service Highlights */}
      <section className="border-b border-line-subtle bg-surface-card/80 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-line-subtle px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          {[
            {
              icon: Truck,
              title: 'Free Pan-India Delivery',
              desc: 'Complimentary express shipping above ₹999',
              pad: 'sm:pr-5',
              pillClass: 'bg-brand-100 text-brand-700',
            },
            {
              icon: RefreshCw,
              title: '7-Day Easy Exchanges',
              desc: 'Doorstep pickup & quick size swaps',
              pad: 'sm:px-5',
              pillClass: 'bg-peach-100 text-peach-700',
            },
            {
              icon: ShieldCheck,
              title: 'Trusted Craft Since 2011',
              desc: 'Fine Indian tailoring across every silhouette',
              pad: 'sm:pl-5',
              pillClass: 'bg-brand-100 text-brand-900',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.36, delay: idx * 0.07, ease: LUXURY_EASE }}
                className={`flex items-center gap-3 py-3.5 sm:py-4 ${item.pad}`}
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.pillClass}`}>
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-primary">
                    {item.title}
                  </p>
                  <p className="text-xs text-ink-secondary">{item.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Fallback Categories if CMS has none */}
      {!hasCmsCategories && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
            <AnimatedSectionHeading eyebrow="Collections" title="Shop by Category" />
            <Link
              href="/products"
              className="shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary transition-colors hover:text-ink-primary"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
            {DEFAULT_CATEGORIES.map((cat, idx) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.44, delay: idx * 0.08, ease: LUXURY_EASE }}
                whileHover={{ y: -4, transition: SNAPPY_SPRING }}
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  className="group relative block aspect-[5/6] overflow-hidden rounded-2xl bg-surface-secondary shadow-sm transition-shadow duration-300 hover:shadow-atelier"
                >
                  <img
                    src={cat.img}
                    alt={cat.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#122030]/80 via-[#1B3146]/15 to-[#122030]/0 transition-opacity duration-300 group-hover:from-[#122030]/90" />
                  <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                    <span className="rounded-full border border-white/30 bg-[#122030]/45 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-white backdrop-blur-sm">
                      0{idx + 1}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-peach-300 group-hover:bg-peach-300 group-hover:text-[#122030]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="absolute bottom-5 left-5 text-white">
                    <h3 className="font-display text-2xl font-semibold">{cat.title}</h3>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs uppercase tracking-[0.14em] text-peach-200 transition-transform duration-300 group-hover:translate-x-1">
                      Explore →
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Dynamic CMS Sections */}
      {extraCmsSections.map((section) => {
        if (section.type === 'FEATURED_CATEGORIES') {
          const cats = section.categories?.length
            ? section.categories.map((c) => ({
                title: c.category.name,
                slug: c.category.slug,
                img:
                  c.category.imageUrl ||
                  'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&q=80',
              }))
            : DEFAULT_CATEGORIES;

          return (
            <section key={section.id} className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
              <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
                <AnimatedSectionHeading
                  eyebrow="Collections"
                  title={section.title || 'Shop by Category'}
                />
                <Link
                  href="/products"
                  className="shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary transition-colors hover:text-ink-primary"
                >
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
                {cats.map((cat, idx) => (
                  <motion.div
                    key={cat.slug}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.44, delay: idx * 0.08, ease: LUXURY_EASE }}
                    whileHover={{ y: -4, transition: SNAPPY_SPRING }}
                  >
                    <Link
                      href={`/products?category=${cat.slug}`}
                      className="group relative block aspect-[5/6] overflow-hidden rounded-2xl bg-surface-secondary shadow-sm transition-shadow duration-300 hover:shadow-atelier"
                    >
                      <img
                        src={cat.img}
                        alt={cat.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#122030]/80 via-[#1B3146]/15 to-[#122030]/0 transition-opacity duration-300 group-hover:from-[#122030]/90" />
                      <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                        <span className="rounded-full border border-white/30 bg-[#122030]/45 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-white backdrop-blur-sm">
                          0{idx + 1}
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-peach-300 group-hover:bg-peach-300 group-hover:text-[#122030]">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="absolute bottom-5 left-5 text-white">
                        <h3 className="font-display text-2xl font-semibold">{cat.title}</h3>
                        <span className="mt-1 inline-flex items-center gap-1 text-xs uppercase tracking-[0.14em] text-peach-200 transition-transform duration-300 group-hover:translate-x-1">
                          Explore →
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </section>
          );
        }

        if (section.type === 'PROMO_BANNER' || section.type === 'COLLECTION_SPOTLIGHT') {
          return (
            <section key={section.id} className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                style={{ background: 'linear-gradient(135deg, #16283B 0%, #24425E 55%, #395B7A 100%)' }}
                className="group relative overflow-hidden rounded-3xl border border-brand-300/30 px-6 py-8 text-white shadow-atelier sm:px-10 sm:py-9"
              >
                {section.imageUrl && (
                  <img
                    src={section.imageUrl}
                    alt={section.title || 'Campaign'}
                    className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#122030]/95 via-[#1B3146]/80 to-[#25425C]/65"
                />
                <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <AnimatedSectionHeading
                      eyebrow="Seasonal Feature"
                      title={section.title || 'Featured Edit'}
                      subtitle={section.subtitle || undefined}
                      eyebrowClassName="text-peach-300"
                      titleClassName="font-display text-2xl font-semibold capitalize text-white sm:text-3xl"
                      subtitleClassName="mt-2 max-w-xl text-sm text-brand-100/90"
                    />
                    <Link
                      href={section.ctaLink || '/products'}
                      className="mt-5 inline-block rounded-xl bg-peach-300 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#122030] shadow-peachGlow transition-colors hover:bg-peach-200"
                    >
                      {section.ctaText || 'Discover'}
                    </Link>
                  </div>
                  <div className="hidden md:col-span-5 md:flex md:justify-end">
                    <div className="max-w-xs rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-peach-200">
                        Small-Batch Seasonal Run
                      </p>
                      <p className="mt-1 font-display text-base font-medium leading-snug text-white">
                        Tailored organic cotton &amp; brushed wool layers ready for pan-India dispatch.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </section>
          );
        }

        if (section.type === 'CUSTOM_HTML' && section.customHtml) {
          return (
            <section
              key={section.id}
              className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
              dangerouslySetInnerHTML={{ __html: section.customHtml }}
            />
          );
        }

        const list =
          section.products && section.products.length > 0
            ? section.products.map((p) => p.product)
            : section.type === 'NEW_ARRIVALS'
              ? newArrivals
              : featured;

        return (
          <section key={section.id} className="bg-surface-secondary py-8 sm:py-10">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
                <AnimatedSectionHeading
                  eyebrow="Curated Edit"
                  title={section.title || 'New Arrivals'}
                />
                <Link
                  href={section.ctaLink || '/products?newArrival=true'}
                  className="shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary hover:text-ink-primary"
                >
                  {section.ctaText || 'View All →'}
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {!list
                  ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
                  : list.length === 0
                    ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
                    : list.map((p, idx) => (
                        <motion.div
                          key={p.id}
                          initial={hasInitialSections || hasInitialNew ? false : { opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.36, delay: idx * 0.04, ease: LUXURY_EASE }}
                        >
                          <ProductCard product={p} />
                        </motion.div>
                      ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* Shop by Fabric & Fit Band */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="rounded-2xl border border-line-subtle av-glass-surface p-4 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <AnimatedSectionHeading
              eyebrow="Browse by Craft"
              title="Shop by Fabric & Fit"
              titleClassName="font-display text-2xl font-semibold text-ink-primary"
            />
            <Link
              href="/products"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700 hover:text-peach-600"
            >
              All Filters →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
            {[
              { label: 'Combed Cotton', sub: 'Soft Breathable Weaves', href: '/products?fabric=Cotton', tint: 'border-brand-200/80 bg-brand-50/85 text-brand-900' },
              { label: 'Pure Linen', sub: 'Airy Weaves', href: '/products?fabric=Linen', tint: 'border-peach-200/80 bg-peach-50/85 text-brand-900' },
              { label: 'Relaxed Fit', sub: 'Easy Comfort', href: '/products?fit=Relaxed+Fit', tint: 'border-line-subtle bg-surface-card text-ink-primary' },
              { label: 'Regular Fit', sub: 'Classic Tailoring', href: '/products?fit=Regular+Fit', tint: 'border-brand-200/80 bg-brand-50/85 text-brand-900' },
              { label: '4★+ Favorites', sub: 'Top Rated', href: '/products?minRating=4', tint: 'border-peach-200/80 bg-peach-50/85 text-brand-900' },
              { label: 'Under ₹1,500', sub: 'Everyday Value', href: '/products?maxPrice=150000', tint: 'border-line-subtle bg-surface-card text-ink-primary' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`group flex flex-col justify-between rounded-xl border p-3 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-peach-400 hover:shadow-sm ${item.tint}`}
              >
                <span className="text-xs font-semibold">{item.label}</span>
                <span className="mt-1 inline-flex items-center justify-between text-[11px] text-ink-secondary">
                  <span>{item.sub}</span>
                  <ArrowRight className="h-3 w-3 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:text-peach-600 group-hover:opacity-100" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Fallback New Arrivals if CMS didn't include it */}
      {!hasCmsNewArrivals && (
        <section className="av-aurora-band py-8 sm:py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
              <AnimatedSectionHeading eyebrow="Just Landed" title="New Arrivals" />
              <Link
                href="/products?newArrival=true"
                className="shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary hover:text-ink-primary"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {loadingNew || (fetchingNew && (!newArrivals || newArrivals.length === 0))
                ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
                : newArrivals && newArrivals.length > 0
                  ? newArrivals.map((p, idx) => (
                      <motion.div
                        key={p.id}
                        initial={hasInitialNew ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.36, delay: idx * 0.04, ease: LUXURY_EASE }}
                      >
                        <ProductCard product={p} priority={idx < 2} />
                      </motion.div>
                    ))
                  : (
                    <div className="col-span-full flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-line-subtle bg-surface-card p-6 text-center text-sm text-ink-secondary">
                      <span>Fresh seasonal arrivals are being curated.</span>
                      <button
                        type="button"
                        onClick={() => void refetchNew()}
                        className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800 hover:bg-brand-100"
                      >
                        Refresh
                      </button>
                      <Link href="/products?newArrival=true" className="font-semibold text-brand-700 underline">
                        Browse collection
                      </Link>
                    </div>
                  )}
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
          <AnimatedSectionHeading eyebrow="Customer Favorites" title="Best Sellers" />
          <Link
            href="/products?bestSeller=true"
            className="shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary hover:text-ink-primary"
          >
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {loadingBest || (fetchingBest && (!bestSellers || bestSellers.length === 0))
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : bestSellers && bestSellers.length > 0
              ? bestSellers.map((p, idx) => (
                  <motion.div
                    key={p.id}
                    initial={hasInitialBest ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.36, delay: idx * 0.04, ease: LUXURY_EASE }}
                  >
                    <ProductCard product={p} />
                  </motion.div>
                ))
              : (
                <div className="col-span-full flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-line-subtle bg-surface-card p-6 text-center text-sm text-ink-secondary">
                  <span>Client favorites are temporarily unavailable.</span>
                  <button
                    type="button"
                    onClick={() => void refetchBest()}
                    className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800 hover:bg-brand-100"
                  >
                    Retry
                  </button>
                  <Link href="/products?bestSeller=true" className="font-semibold text-brand-700 underline">
                    View all garments
                  </Link>
                </div>
              )}
        </div>
      </section>

      {/* VastraVita Editorial Manifesto — Soft Atelier Paper + Tactile Bespoke Tailoring Sign-off */}
      <section className="relative overflow-hidden border-t border-line-subtle av-aurora-band px-4 py-10 text-ink-primary sm:px-6 sm:py-12 lg:px-8">
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 rounded-3xl border border-white/85 av-glass-surface av-atelier-weave p-6 shadow-atelier sm:p-9 md:grid-cols-12 lg:gap-9">
          <div className="min-w-0 text-center md:col-span-7 md:text-left">
            <AnimatedSectionHeading
              eyebrow={profile.manifestoEyebrow}
              title={profile.manifestoTitle}
              subtitle={profile.manifestoBody}
              eyebrowClassName="text-peach-600"
              titleClassName="font-display text-2xl font-semibold text-ink-primary sm:text-3xl lg:text-4xl"
              subtitleClassName="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary"
            />
            <div className="mt-5 grid grid-cols-3 gap-2.5 border-y border-line-subtle/80 py-3.5 text-left">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-700">
                  Small-Batch
                </p>
                <p className="mt-0.5 text-[11px] text-ink-secondary">Controlled tailoring runs</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-700">
                  Hand-Pressed
                </p>
                <p className="mt-0.5 text-[11px] text-ink-secondary">Inspected before dispatch</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-700">
                  Est. 2011
                </p>
                <p className="mt-0.5 text-[11px] text-ink-secondary">Finished in our studio</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-4 md:justify-start">
              <Link
                href="/about"
                className="inline-block rounded-xl border border-brand-700 bg-brand-700 px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-powderGlow transition-colors hover:bg-brand-900"
              >
                Discover Our Craft
              </Link>
              <span className="font-display text-sm italic text-brand-800">
                &mdash; VastraVita Tailoring Desk
              </span>
            </div>
          </div>

          <div className="min-w-0 flex justify-center md:col-span-5">
            <div className="relative h-60 w-full max-w-sm overflow-hidden rounded-2xl border border-brand-200/80 bg-[#EFF4FA] p-4 shadow-atelier sm:h-64">
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <AtelierPrismCanvas className="h-full w-full opacity-95" />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E243B]/25 via-transparent to-white/35"
              />
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="av-glass-surface inline-flex items-center gap-1.5 rounded-full border border-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-800 shadow-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-peach-500" aria-hidden="true" />
                    Atelier Folio
                  </span>
                  <div className="flex items-center -space-x-1.5" aria-label="Primary house fabrics">
                    {[
                      { name: 'Cotton', swatch: 'bg-[#DFEEF5]' },
                      { name: 'Linen', swatch: 'bg-[#F8E4D8]' },
                      { name: 'Wool', swatch: 'bg-[#274D6E]' },
                    ].map((fabric) => (
                      <span
                        key={fabric.name}
                        title={fabric.name}
                        className={`h-6 w-6 rounded-full border-2 border-white shadow-xs ${fabric.swatch}`}
                      />
                    ))}
                  </div>
                </div>

                <Link
                  href="/about"
                  className="av-glass-surface group/folio flex items-center justify-between gap-3 rounded-xl border border-white/90 px-3.5 py-2.5 text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-peach-600">
                      Ludhiana &amp; UP Studios
                    </p>
                    <p className="mt-0.5 truncate font-display text-sm font-semibold text-brand-900">
                      Natural Weaves &amp; Tailoring
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-700 transition-transform duration-200 group-hover/folio:translate-x-0.5 group-hover/folio:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
