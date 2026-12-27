'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, Truck, ShieldCheck, RefreshCw, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { LUXURY_EASE, SNAPPY_SPRING } from '@/lib/motion';
import { useStoreProfile } from '@/lib/useStoreProfile';
import { ProductCard, ProductCardData } from '@/components/ProductCard';
import { ProductCardSkeleton, CountryHeritageBadge } from '@/components/av-ui';
import { HeroSilkCanvas, AtelierPrismCanvas } from '@/components/three/ThreeShowcase';

interface HomepageSection {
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

export default function HomePage() {
  const profile = useStoreProfile();
  const { data: sections } = useQuery({
    queryKey: ['cms-homepage'],
    queryFn: async () => {
      const res = await api.get<{ data: HomepageSection[] }>('/cms/homepage');
      return res.data.data;
    },
  });

  const { data: newArrivals, isLoading: loadingNew } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: async () => {
      const res = await api.get<{ data: ProductCardData[] }>('/products/new-arrivals?limit=4');
      return res.data.data;
    },
  });

  const { data: featured } = useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const res = await api.get<{ data: ProductCardData[] }>('/products/featured?limit=4');
      return res.data.data;
    },
  });

  const { data: bestSellers, isLoading: loadingBest } = useQuery({
    queryKey: ['best-sellers'],
    queryFn: async () => {
      const res = await api.get<{ data: ProductCardData[] }>('/products/best-sellers?limit=4');
      return res.data.data;
    },
  });

  const hero = sections?.find((s) => s.type === 'HERO_BANNER') ?? {
    id: 'fallback-hero',
    type: 'HERO_BANNER' as const,
    title: 'Autumn / Winter Collection',
    subtitle: 'Architectural silhouettes crafted in heavyweight organic cotton & brushed wool.',
    ctaText: 'Explore Collection',
    ctaLink: '/products',
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=85',
  };

  const extraCmsSections = sections?.filter((s) => s.type !== 'HERO_BANNER') ?? [];
  const hasCmsCategories = extraCmsSections.some((s) => s.type === 'FEATURED_CATEGORIES');
  const hasCmsNewArrivals = extraCmsSections.some((s) => s.type === 'NEW_ARRIVALS');

  return (
    <div>
      {/* Hero Banner — Real-Time Three.js 3D Couture Silk Wave + Split Atelier Showcase */}
      <section className="relative overflow-hidden border-b border-line-subtle av-aurora-band">
        <div className="pointer-events-none absolute inset-0">
          <HeroSilkCanvas className="h-full w-full opacity-90" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#F6F3FC]/45 lg:bg-gradient-to-r lg:from-[#F6F3FC]/90 lg:via-[#F6F3FC]/55 lg:to-[#F6F3FC]/15"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 pb-10 pt-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-14">
          <div className="min-w-0 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.06, ease: LUXURY_EASE }}
              className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-brand-200/90 bg-surface-card/90 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-900 shadow-xs backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2 shrink-0 items-center justify-center" aria-hidden="true">
                <span className="animate-vv-beacon-ring absolute inset-0 rounded-full bg-peach-500" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-peach-500" />
              </span>
              <span className="animate-vv-wordmark-dark">VastraVita</span>
              <span className="text-brand-300">·</span>
              <span className="text-brand-700">Parent Legacy Since 2011</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.16, ease: LUXURY_EASE }}
              className="mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.06] text-ink-primary sm:text-5xl lg:text-6xl"
            >
              {hero.title}
            </motion.h1>

            {hero.subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.28, ease: LUXURY_EASE }}
                className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg"
              >
                {hero.subtitle}
              </motion.p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.38, ease: LUXURY_EASE }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <motion.div whileHover={{ y: -2, transition: SNAPPY_SPRING }} whileTap={{ scaleX: 1.03, scaleY: 0.94 }}>
                <Link
                  href={hero.ctaLink || '/products'}
                  className="group/hero inline-flex items-center gap-2 rounded-xl bg-brand-700 px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink-inverse shadow-powderGlow transition-colors hover:bg-brand-900"
                >
                  {hero.ctaText || 'Explore Collection'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/hero:translate-x-1" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2, transition: SNAPPY_SPRING }} whileTap={{ scaleX: 1.03, scaleY: 0.94 }}>
                <Link
                  href="/products?newArrival=true"
                  className="inline-flex items-center gap-2 rounded-xl border border-peach-400/60 bg-peach-300 px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-brand-900 shadow-peachGlow transition-colors hover:bg-peach-200"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  New Arrivals
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.46, ease: LUXURY_EASE }}
              className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7"
            >
              {[
                'Hand-Finished Drapes',
                'Breathable Combed Cottons',
                'True-to-Size Tailoring',
              ].map((pill) => (
                <span
                  key={pill}
                  className="av-glass-surface rounded-full border border-line-subtle px-3.5 py-1.5 text-[11px] font-medium text-brand-700 shadow-xs"
                >
                  {pill}
                </span>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.68, delay: 0.2, ease: LUXURY_EASE }}
            whileHover={{ y: -4, transition: SNAPPY_SPRING }}
            className="min-w-0 lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md rounded-2xl border border-white/85 bg-surface-card/90 p-3 shadow-atelier backdrop-blur-md">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-secondary">
                {hero.imageUrl ? (
                  <img
                    src={hero.imageUrl}
                    alt={hero.title || 'VastraVita'}
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-3xl text-ink-muted">
                    VastraVita
                  </div>
                )}
                <span className="av-glass-surface pointer-events-none absolute left-3.5 top-3.5 rounded-full border border-white/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-900 shadow-xs">
                  260+ GSM · Supima &amp; Linen
                </span>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#01265A]/45 via-[#01265A]/0 to-[#01265A]/0" />
                <div className="av-glass-surface absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-xl border border-white/90 px-4 py-3 text-ink-primary shadow-sm">
                  <div className="min-w-0 flex-1">
                    <CountryHeritageBadge
                      label="Crafted in India · Legacy Since 2011"
                      theme="dark"
                      compact
                    />
                    <p className="mt-0.5 truncate font-display text-sm font-semibold text-brand-900">
                      VastraVita Atelier Edit
                    </p>
                  </div>
                  <Link
                    href={hero.ctaLink || '/products'}
                    className="shrink-0 rounded-lg bg-brand-700 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-brand-900"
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
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-line-subtle px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            {
              icon: Truck,
              title: 'Pan-India Complimentary Delivery',
              desc: 'Free express shipping on orders above ₹999',
              pad: 'sm:pr-6',
              pillClass: 'bg-brand-100 text-brand-700',
            },
            {
              icon: RefreshCw,
              title: '7-Day Easy Exchanges',
              desc: 'Hassle-free doorstep pickup & size swaps',
              pad: 'sm:px-6',
              pillClass: 'bg-peach-100 text-peach-700',
            },
            {
              icon: ShieldCheck,
              title: 'VastraVita Craftsmanship',
              desc: 'Parent textile house in Indian market since 2011 · 260+ GSM cottons',
              pad: 'sm:pl-6',
              pillClass: 'bg-brand-100 text-brand-900',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.38, delay: idx * 0.08, ease: LUXURY_EASE }}
                className={`flex items-center gap-3.5 py-5 ${item.pad}`}
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.pillClass}`}>
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-primary">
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
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="mb-7 flex items-end justify-between sm:mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Collections</p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-ink-primary">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs font-medium uppercase tracking-[0.15em] text-ink-secondary transition-colors hover:text-ink-primary"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {DEFAULT_CATEGORIES.map((cat, idx) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.48, delay: idx * 0.09, ease: LUXURY_EASE }}
                whileHover={{ y: -5, transition: SNAPPY_SPRING }}
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-surface-secondary shadow-sm transition-shadow duration-300 hover:shadow-atelier"
                >
                  <img
                    src={cat.img}
                    alt={cat.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#122030]/80 via-[#1B3146]/15 to-[#122030]/0 transition-opacity duration-300 group-hover:from-[#122030]/90" />
                  <div className="absolute left-5 right-5 top-5 flex items-center justify-between">
                    <span className="rounded-full border border-white/30 bg-[#122030]/45 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-widest text-white backdrop-blur-sm">
                      0{idx + 1}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-peach-300 group-hover:bg-peach-300 group-hover:text-[#122030]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="absolute bottom-6 left-6 text-white">
                    <h3 className="font-display text-2xl font-semibold">{cat.title}</h3>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs uppercase tracking-[0.15em] text-peach-200 transition-transform duration-300 group-hover:translate-x-1">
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
            <section key={section.id} className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
              <div className="mb-7 flex items-end justify-between sm:mb-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Collections</p>
                  <h2 className="mt-1 font-display text-3xl font-semibold text-ink-primary">
                    {section.title || 'Shop by Category'}
                  </h2>
                </div>
                <Link
                  href="/products"
                  className="text-xs font-medium uppercase tracking-[0.15em] text-ink-secondary transition-colors hover:text-ink-primary"
                >
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {cats.map((cat, idx) => (
                  <motion.div
                    key={cat.slug}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.48, delay: idx * 0.09, ease: LUXURY_EASE }}
                    whileHover={{ y: -5, transition: SNAPPY_SPRING }}
                  >
                    <Link
                      href={`/products?category=${cat.slug}`}
                      className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-surface-secondary shadow-sm transition-shadow duration-300 hover:shadow-atelier"
                    >
                      <img
                        src={cat.img}
                        alt={cat.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#122030]/80 via-[#1B3146]/15 to-[#122030]/0 transition-opacity duration-300 group-hover:from-[#122030]/90" />
                      <div className="absolute left-5 right-5 top-5 flex items-center justify-between">
                        <span className="rounded-full border border-white/30 bg-[#122030]/45 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-widest text-white backdrop-blur-sm">
                          0{idx + 1}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-peach-300 group-hover:bg-peach-300 group-hover:text-[#122030]">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="absolute bottom-6 left-6 text-white">
                        <h3 className="font-display text-2xl font-semibold">{cat.title}</h3>
                        <span className="mt-1 inline-flex items-center gap-1 text-xs uppercase tracking-[0.15em] text-peach-200 transition-transform duration-300 group-hover:translate-x-1">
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
            <section key={section.id} className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: LUXURY_EASE }}
                style={{ background: 'linear-gradient(135deg, #16283B 0%, #24425E 55%, #395B7A 100%)' }}
                className="group relative overflow-hidden rounded-3xl border border-brand-300/30 px-6 py-10 text-white shadow-atelier sm:px-12 sm:py-12"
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
                <div className="relative z-10 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-peach-300">
                      Editorial Feature
                    </p>
                    <h2 className="mt-2 font-display text-3xl font-semibold capitalize text-white sm:text-4xl">
                      {section.title}
                    </h2>
                    {section.subtitle && (
                      <p className="mt-3 max-w-xl text-sm text-brand-100/90">{section.subtitle}</p>
                    )}
                    <Link
                      href={section.ctaLink || '/products'}
                      className="mt-6 inline-block rounded-xl bg-peach-300 px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#122030] shadow-peachGlow transition-colors hover:bg-peach-200"
                    >
                      {section.ctaText || 'Discover'}
                    </Link>
                  </div>
                  <div className="hidden md:col-span-5 md:flex md:justify-end">
                    <div className="max-w-xs rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-peach-200">
                        Limited Season Run
                      </p>
                      <p className="mt-1.5 font-display text-lg font-medium text-white">
                        Tailored organic wool &amp; combed heavyweights ready for pan-India dispatch.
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
              className="mx-auto max-w-7xl px-6 py-12"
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
          <section key={section.id} className="bg-surface-secondary py-10 sm:py-12 lg:py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-7 flex items-end justify-between sm:mb-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Curated Edit</p>
                  <h2 className="mt-1 font-display text-3xl font-semibold text-ink-primary">
                    {section.title || 'New Arrivals'}
                  </h2>
                </div>
                <Link
                  href={section.ctaLink || '/products?newArrival=true'}
                  className="text-xs font-medium uppercase tracking-[0.15em] text-ink-secondary hover:text-ink-primary"
                >
                  {section.ctaText || 'View All →'}
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3.5 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
                {!list
                  ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
                  : list.map((p, idx) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.42, delay: idx * 0.06, ease: LUXURY_EASE }}
                      >
                        <ProductCard product={p} />
                      </motion.div>
                    ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* Shop by Fabric & Silhouette Band */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 sm:pb-12 lg:px-8">
        <div className="rounded-2xl border border-line-subtle av-glass-surface p-5 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">
                Browse by Craft
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink-primary">
                Shop by Fabric &amp; Silhouette
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700 hover:text-peach-600"
            >
              All Filters →
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Combed Cotton', sub: '260+ GSM Breathable', href: '/products?fabric=Cotton', tint: 'border-brand-200/80 bg-brand-50/85 text-brand-900' },
              { label: 'Pure Linen', sub: 'Summer Drapes', href: '/products?fabric=Linen', tint: 'border-peach-200/80 bg-peach-50/85 text-brand-900' },
              { label: 'Relaxed Fit', sub: 'Modern Ease', href: '/products?fit=Relaxed+Fit', tint: 'border-line-subtle bg-surface-card text-ink-primary' },
              { label: 'Regular Fit', sub: 'Everyday Block', href: '/products?fit=Regular+Fit', tint: 'border-brand-200/80 bg-brand-50/85 text-brand-900' },
              { label: '4★+ Favorites', sub: 'Verified Ratings', href: '/products?minRating=4', tint: 'border-peach-200/80 bg-peach-50/85 text-brand-900' },
              { label: 'Under ₹1,500', sub: 'Accessible Luxury', href: '/products?maxPrice=150000', tint: 'border-line-subtle bg-surface-card text-ink-primary' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`group flex flex-col justify-between rounded-xl border p-3.5 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-peach-400 hover:shadow-sm ${item.tint}`}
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
        <section className="av-aurora-band py-10 sm:py-12 lg:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-7 flex items-end justify-between sm:mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Just Landed</p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-ink-primary">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/products?newArrival=true"
                className="text-xs font-medium uppercase tracking-[0.15em] text-ink-secondary hover:text-ink-primary"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3.5 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {loadingNew
                ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
                : newArrivals?.map((p, idx) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.42, delay: idx * 0.06, ease: LUXURY_EASE }}
                    >
                      <ProductCard product={p} priority={idx < 2} />
                    </motion.div>
                  ))}
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="mb-7 flex items-end justify-between sm:mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Most Coveted</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-ink-primary">Best Sellers</h2>
          </div>
          <Link
            href="/products?bestSeller=true"
            className="text-xs font-medium uppercase tracking-[0.15em] text-ink-secondary hover:text-ink-primary"
          >
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {loadingBest
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : bestSellers?.map((p, idx) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.42, delay: idx * 0.06, ease: LUXURY_EASE }}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
        </div>
      </section>

      {/* VastraVita Editorial Manifesto — Luminous Soft Lavender + Three.js Pleated Silk Weave */}
      <section className="relative overflow-hidden border-t border-line-subtle av-aurora-band px-4 py-10 text-ink-primary sm:px-6 sm:py-12 lg:px-8">
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 rounded-3xl border border-white/80 av-glass-surface p-6 shadow-atelier sm:p-10 md:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            className="min-w-0 text-center md:col-span-7 md:text-left"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-peach-600">
              {profile.manifestoEyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
              {profile.manifestoTitle}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary">
              {profile.manifestoBody}
            </p>
            <Link
              href="/about"
              className="mt-8 inline-block rounded-xl border border-brand-700 bg-brand-700 px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-powderGlow transition-colors hover:bg-brand-900"
            >
              Discover Our Craft
            </Link>
          </motion.div>

          <div className="min-w-0 flex justify-center md:col-span-5">
            <div className="relative h-64 w-full max-w-sm overflow-hidden rounded-2xl border border-brand-200/70 bg-gradient-to-br from-[#DCECF7]/70 via-[#F6F3FC]/85 to-[#FCE4D8]/70 shadow-inner sm:h-72">
              <AtelierPrismCanvas className="h-full w-full" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
