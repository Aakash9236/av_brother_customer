'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { api } from '@/lib/api';
import { looksLikeNaturalLanguageQuery } from '@/lib/searchIntent';
import { LUXURY_EASE, SNAPPY_SPRING } from '@/lib/motion';
import { ProductCard, ProductCardData } from '@/components/ProductCard';
import { ProductCardSkeleton } from '@/components/av-ui';
import { LuxurySelect } from '@/components/ui/Select';

interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  children?: CategoryNode[];
}

interface FilterAttribute {
  id: string;
  name: string;
  slug: string;
  type: string;
  values: { id: string; value: string; colorHex: string | null }[];
}

interface ProductFilterOptions {
  fabrics: string[];
  fits: string[];
  patterns: string[];
  sleeveLengths: string[];
  occasions: string[];
  freeShippingThresholdPaise: number;
}

interface AiFilterChip {
  id: string;
  key: string;
  label: string;
  value: string;
  source: 'explicit' | 'inferred' | 'manual';
  removable: boolean;
}

interface AiSearchMeta {
  route: 'traditional' | 'ai';
  routeReasons: string[];
  usedAi: boolean;
  fallbackUsed: boolean;
  fallbackReason?: string;
  originalQuery: string;
  keywords: string;
  semanticQuery: string;
  chips: AiFilterChip[];
  softPreferences: string[];
  appliedFilters: Record<string, string | number | boolean>;
  confidence: number;
  ambiguous: boolean;
  clarificationHint?: string;
  recovery?: {
    occurred: boolean;
    message: string;
    relaxedConstraints: string[];
    preservedConstraints: string[];
  };
  modelVersion?: string;
  cacheHit: 'results' | 'intent' | 'none';
  latencyMs: number;
}

interface ProductsResponse {
  data: ProductCardData[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    ai?: AiSearchMeta;
  };
}

const PRICE_RANGES = [
  { label: 'Under ₹1,500', min: '', max: '150000' },
  { label: '₹1,500 – ₹3,000', min: '150000', max: '300000' },
  { label: '₹3,000 – ₹6,000', min: '300000', max: '600000' },
  { label: 'Above ₹6,000', min: '600000', max: '' },
];

function ProductsCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [size, setSize] = useState(searchParams.get('size') || '');
  const [color, setColor] = useState(searchParams.get('color') || '');
  const [fabric, setFabric] = useState(searchParams.get('fabric') || '');
  const [fit, setFit] = useState(searchParams.get('fit') || '');
  const [pattern, setPattern] = useState(searchParams.get('pattern') || '');
  const [sleeveLength, setSleeveLength] = useState(searchParams.get('sleeveLength') || '');
  const [occasion, setOccasion] = useState(searchParams.get('occasion') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [minDiscount, setMinDiscount] = useState(searchParams.get('minDiscount') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '');
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
  const [mode, setMode] = useState(searchParams.get('mode') || '');
  const [source, setSource] = useState(searchParams.get('source') || '');
  const [dismissed, setDismissed] = useState(searchParams.get('dismissed') || '');
  const [inStock, setInStock] = useState(searchParams.get('inStock') === 'true');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const newArrival = searchParams.get('newArrival') === 'true';
  const featured = searchParams.get('featured') === 'true';
  const bestSeller = searchParams.get('bestSeller') === 'true';
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    setCategory(searchParams.get('category') || '');
    setSize(searchParams.get('size') || '');
    setColor(searchParams.get('color') || '');
    setFabric(searchParams.get('fabric') || '');
    setFit(searchParams.get('fit') || '');
    setPattern(searchParams.get('pattern') || '');
    setSleeveLength(searchParams.get('sleeveLength') || '');
    setOccasion(searchParams.get('occasion') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setMinRating(searchParams.get('minRating') || '');
    setMinDiscount(searchParams.get('minDiscount') || '');
    const urlQ = searchParams.get('q') || '';
    const urlMode = searchParams.get('mode') || '';
    const urlSource = searchParams.get('source') || '';
    const urlDismissed = searchParams.get('dismissed') || '';
    const activeAi = Boolean(
      urlQ && (urlMode === 'ai' || urlSource === 'voice' || (urlMode !== 'traditional' && looksLikeNaturalLanguageQuery(urlQ))),
    );
    setSort(searchParams.get('sort') || '');
    setQ(urlQ);
    setSearchInput(urlQ);
    setMode(urlMode);
    setSource(urlSource);
    setDismissed(urlDismissed);
    setInStock(searchParams.get('inStock') === 'true');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  const updateUrl = (
    overrides: Record<string, string | boolean | number | null>,
    options?: { replace?: boolean },
  ) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(overrides).forEach(([k, v]) => {
      if (v === '' || v === false || v === null || v === undefined) next.delete(k);
      else next.set(k, String(v));
    });
    const qs = next.toString();
    const target = qs ? `/products?${qs}` : '/products';
    if (options?.replace) {
      router.replace(target, { scroll: false });
    } else {
      router.push(target, { scroll: false });
    }
  };

  useEffect(() => {
    if (searchInput === q) return;
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      const nextAi = trimmed ? looksLikeNaturalLanguageQuery(trimmed) : false;
      updateUrl(
        {
          q: trimmed || null,
          mode: trimmed ? (nextAi ? 'ai' : null) : null,
          source: null,
          dismissed: null,
          page: 1,
        },
        { replace: true },
      );
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, q]);

  const { data: categories } = useQuery({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const res = await api.get<{ data: CategoryNode[] }>('/categories');
      return res.data.data;
    },
  });

  const { data: attributes } = useQuery({
    queryKey: ['filter-attributes'],
    queryFn: async () => {
      const res = await api.get<{ data: FilterAttribute[] }>('/attributes?filterable=true');
      return res.data.data;
    },
  });

  const { data: filterOptions } = useQuery({
    queryKey: ['product-filter-options'],
    queryFn: async () => {
      const res = await api.get<{ data: ProductFilterOptions }>('/products/filters');
      return res.data.data;
    },
    staleTime: 60_000,
  });

  const isAiSearchActive = Boolean(
    q && (mode === 'ai' || source === 'voice' || (mode !== 'traditional' && looksLikeNaturalLanguageQuery(q))),
  );

  const { data: catalog, isLoading, isFetching } = useQuery({
    queryKey: [
      'products-list',
      isAiSearchActive ? 'ai' : 'catalog',
      category,
      size,
      color,
      fabric,
      fit,
      pattern,
      sleeveLength,
      occasion,
      minPrice,
      maxPrice,
      minRating,
      minDiscount,
      sort,
      q,
      mode,
      source,
      dismissed,
      inStock,
      page,
      newArrival,
      featured,
      bestSeller,
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (size) params.set('size', size);
      if (color) params.set('color', color);
      if (fabric) params.set('fabric', fabric);
      if (fit) params.set('fit', fit);
      if (pattern) params.set('pattern', pattern);
      if (sleeveLength) params.set('sleeveLength', sleeveLength);
      if (occasion) params.set('occasion', occasion);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (minRating) params.set('minRating', minRating);
      if (minDiscount) params.set('minDiscount', minDiscount);
      if (sort) params.set('sort', sort);
      else if (!isAiSearchActive) params.set('sort', 'newest');
      if (q) params.set('q', q);
      if (inStock) params.set('inStock', 'true');
      if (newArrival) params.set('newArrival', 'true');
      if (featured) params.set('featured', 'true');
      if (bestSeller) params.set('bestSeller', 'true');
      params.set('page', String(page));
      params.set('limit', '12');

      if (isAiSearchActive) {
        if (mode) params.set('mode', mode);
        if (source) params.set('source', source);
        if (dismissed) params.set('dismissed', dismissed);
        const res = await api.get<ProductsResponse>(`/search/ai?${params.toString()}`, {
          timeout: 45000,
        });
        return res.data;
      }

      const res = await api.get<ProductsResponse>(`/products?${params.toString()}`);
      return res.data;
    },
  });

  const aiMeta = catalog?.meta?.ai;

  const handleDismissAiChip = (chip: AiFilterChip) => {
    const token = chip.key === 'softPreference' ? chip.id : chip.key;
    const currentDismissed = dismissed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const nextDismissed = Array.from(new Set([...currentDismissed, token])).join(',');
    const overrides: Record<string, string | boolean | number | null> = {
      dismissed: nextDismissed || null,
      page: 1,
    };
    if (chip.key === 'category') overrides.category = null;
    else if (chip.key === 'size') overrides.size = null;
    else if (chip.key === 'color') overrides.color = null;
    else if (chip.key === 'fabric') overrides.fabric = null;
    else if (chip.key === 'fit') overrides.fit = null;
    else if (chip.key === 'pattern') overrides.pattern = null;
    else if (chip.key === 'sleeveLength') overrides.sleeveLength = null;
    else if (chip.key === 'occasion') overrides.occasion = null;
    else if (chip.key === 'price') {
      overrides.minPrice = null;
      overrides.maxPrice = null;
    } else if (chip.key === 'minRating') overrides.minRating = null;
    else if (chip.key === 'minDiscount') overrides.minDiscount = null;
    else if (chip.key === 'inStock') overrides.inStock = null;
    else if (chip.key === 'newArrival') overrides.newArrival = null;
    else if (chip.key === 'bestSeller') overrides.bestSeller = null;
    else if (chip.key === 'featured') overrides.featured = null;

    updateUrl(overrides);
  };

  const flatCategories: { name: string; slug: string }[] = [];
  if (hydrated) {
    categories?.forEach((c) => {
      flatCategories.push({ name: c.name, slug: c.slug });
      c.children?.forEach((sub) => flatCategories.push({ name: `${c.name} / ${sub.name}`, slug: sub.slug }));
    });
  }

  const sizeAttr = hydrated ? attributes?.find((a) => a.slug === 'size') : undefined;
  const colorAttr = hydrated ? attributes?.find((a) => a.slug === 'color') : undefined;
  const activeFilterOptions = hydrated ? filterOptions : undefined;
  const activeClothingCount = [
    fabric,
    fit,
    pattern,
    sleeveLength,
    occasion,
    minPrice || maxPrice,
    minRating,
    minDiscount,
  ].filter(Boolean).length;
  const priceBandValue = minPrice || maxPrice ? `${minPrice}-${maxPrice}` : '';

  const clearAll = () => {
    setSearchInput('');
    router.push('/products', { scroll: false });
  };

  const hasFilters = !!(
    category ||
    size ||
    color ||
    fabric ||
    fit ||
    pattern ||
    sleeveLength ||
    occasion ||
    minPrice ||
    maxPrice ||
    minRating ||
    minDiscount ||
    q ||
    inStock ||
    newArrival ||
    featured ||
    bestSeller
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="av-aurora-band flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-line-subtle p-6 shadow-xs sm:p-8">
        <div>
          <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Link href="/" className="hover:text-brand-700">Home</Link>
            <span>/</span>
            <span className="font-medium text-ink-primary">Catalog</span>
          </nav>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">VastraVita Catalog</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
            {category
              ? category
                  .split('-')
                  .map((word) => (word ? `${word[0].toUpperCase()}${word.slice(1)}` : ''))
                  .join(' ')
              : newArrival
                ? 'New Arrivals'
                : bestSeller
                  ? 'Best Sellers'
                  : featured
                    ? 'Featured Edit'
                    : 'All Garments'}
          </h1>
        </div>
        {hydrated && catalog?.meta && (
          <span className="rounded-full border border-brand-200 bg-surface-card/90 px-4 py-1.5 text-xs font-semibold text-brand-800 shadow-xs">
            {catalog.meta.total} curated {catalog.meta.total === 1 ? 'piece' : 'pieces'}
          </span>
        )}
      </div>

      {/* Filter Bar */}
      <div className="relative z-30 my-6 space-y-3.5 rounded-2xl border border-line-subtle av-glass-surface p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <div className="relative col-span-2 sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-600" />
              <input
                id="catalog-search-input"
                name="q"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const trimmed = searchInput.trim();
                    updateUrl({
                      q: trimmed || null,
                      mode: trimmed && looksLikeNaturalLanguageQuery(trimmed) ? 'ai' : null,
                      source: null,
                      dismissed: null,
                      page: 1,
                    });
                  }
                }}
                placeholder="Ask AI or search fabrics..."
                aria-label="Search garments or ask AI"
                className={`min-h-[40px] w-full rounded-xl border bg-gradient-to-r from-[#F3F8FD] via-[#FDFCFF] to-[#FFF6F1] py-2 pl-9 pr-14 text-xs text-ink-primary placeholder:text-ink-secondary/75 transition-[border-color,box-shadow] focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200/60 ${
                  looksLikeNaturalLanguageQuery(searchInput) ? 'border-brand-500 shadow-xs' : 'border-brand-200/90'
                }`}
              />
              <span
                className={`pointer-events-none absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider transition-colors ${
                  looksLikeNaturalLanguageQuery(searchInput)
                    ? 'border-brand-700 bg-brand-700 text-white'
                    : 'border-brand-200/80 bg-gradient-to-r from-[#E3F0FA] to-[#FCE4D8] text-brand-900'
                }`}
              >
                <Sparkles
                  className={`h-2.5 w-2.5 ${looksLikeNaturalLanguageQuery(searchInput) ? 'text-peach-300' : 'text-peach-600'}`}
                />
                AI
              </span>
            </div>

            <LuxurySelect
              id="catalog-category-select"
              name="category"
              ariaLabel="Filter by category"
              value={category}
              onChange={(val) => updateUrl({ category: val, page: 1 })}
              options={[
                { value: '', label: 'All Categories' },
                ...flatCategories.map((c) => ({ value: c.slug, label: c.name })),
              ]}
              className="sm:w-44"
            />

            <LuxurySelect
              id="catalog-size-select"
              name="size"
              ariaLabel="Filter by size"
              value={size}
              onChange={(val) => updateUrl({ size: val, page: 1 })}
              options={[
                { value: '', label: 'All Sizes' },
                ...(sizeAttr?.values ?? ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((v) => ({ id: v, value: v }))).map(
                  (s) => ({ value: s.value, label: s.value }),
                ),
              ]}
              className="sm:w-32"
            />

            {colorAttr && (
              <LuxurySelect
                id="catalog-color-select"
                name="color"
                ariaLabel="Filter by color"
                value={color}
                onChange={(val) => updateUrl({ color: val, page: 1 })}
                options={[
                  { value: '', label: 'All Colors' },
                  ...colorAttr.values.map((c) => ({
                    value: c.value,
                    label: c.value,
                    swatchHex: c.colorHex,
                  })),
                ]}
                className="sm:w-36"
              />
            )}

            <button
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                showMoreFilters || activeClothingCount > 0
                  ? 'border-brand-700 bg-brand-700 text-white shadow-powderGlow'
                  : 'border-line-default bg-[#FDFCFF] text-ink-primary hover:border-peach-400'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Clothing Filters</span>
              {activeClothingCount > 0 && (
                <span className="ml-0.5 rounded-full bg-peach-300 px-1.5 py-0.5 text-[10px] font-bold text-brand-900">
                  {activeClothingCount}
                </span>
              )}
            </button>

            <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-line-default bg-[#FDFCFF] px-3.5 py-2 text-xs font-medium text-ink-primary transition-colors hover:border-brand-300">
              <input
                id="catalog-instock-toggle"
                name="inStock"
                type="checkbox"
                checked={inStock}
                onChange={(e) => updateUrl({ inStock: e.target.checked, page: 1 })}
                className="accent-brand-700"
              />
              <span>In Stock Only</span>
            </label>
          </div>

          <LuxurySelect
            id="catalog-sort-select"
            name="sort"
            ariaLabel="Sort products"
            value={
              sort ||
              (aiMeta?.appliedFilters?.sort ? String(aiMeta.appliedFilters.sort) : '') ||
              (isAiSearchActive ? 'relevance' : 'newest')
            }
            highlightActive={false}
            panelAlign="right"
            onChange={(val) => updateUrl({ sort: val, page: 1 })}
            options={[
              ...(isAiSearchActive ? [{ value: 'relevance', label: 'Sort: AI Relevance' }] : []),
              { value: 'newest', label: 'Sort: Newest' },
              { value: 'popular', label: 'Sort: Popular' },
              { value: 'rating_desc', label: 'Sort: Top Rated' },
              { value: 'discount_desc', label: 'Sort: Biggest Discount' },
              { value: 'price_asc', label: 'Price: Low to High' },
              { value: 'price_desc', label: 'Price: High to Low' },
            ]}
            className="sm:w-48"
          />
        </div>

        {/* Quick Pastel Discovery Pills */}
        <div className="flex flex-wrap items-center gap-2 border-t border-line-subtle/70 pt-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Quick Edits:
          </span>
          <button
            type="button"
            onClick={() => updateUrl({ newArrival: newArrival ? null : 'true', page: 1 })}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
              newArrival
                ? 'border-brand-700 bg-brand-700 text-white shadow-powderGlow'
                : 'border-brand-200 bg-brand-50 text-brand-700 hover:border-brand-400'
            }`}
          >
            New Arrivals
          </button>
          <button
            type="button"
            onClick={() => updateUrl({ minRating: minRating === '4' ? null : '4', page: 1 })}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
              minRating === '4'
                ? 'border-peach-500 bg-peach-300 text-brand-900 shadow-peachGlow'
                : 'border-peach-200 bg-peach-50 text-peach-700 hover:border-peach-400'
            }`}
          >
            4★ &amp; Above
          </button>
          <button
            type="button"
            onClick={() => updateUrl({ minDiscount: minDiscount === '25' ? null : '25', page: 1 })}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
              minDiscount === '25'
                ? 'border-peach-500 bg-peach-300 text-brand-900 shadow-peachGlow'
                : 'border-peach-200 bg-peach-50 text-peach-700 hover:border-peach-400'
            }`}
          >
            25%+ Off
          </button>
          <button
            type="button"
            onClick={() => updateUrl({ inStock: inStock ? null : 'true', page: 1 })}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
              inStock
                ? 'border-brand-700 bg-brand-700 text-white shadow-powderGlow'
                : 'border-line-default bg-[#FDFCFF] text-ink-secondary hover:border-brand-400 hover:text-ink-primary'
            }`}
          >
            Ready to Ship
          </button>
        </div>

        {(showMoreFilters || activeClothingCount > 0) && (
          <div className="rounded-xl border border-line-subtle bg-[#FDFCFF]/80 p-3.5 shadow-xs">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <LuxurySelect
                id="catalog-fabric-select"
                name="fabric"
                label="Fabric"
                ariaLabel="Filter by fabric"
                value={fabric}
                onChange={(val) => updateUrl({ fabric: val, page: 1 })}
                options={[
                  { value: '', label: 'All Fabrics' },
                  ...(activeFilterOptions?.fabrics ?? []).map((f) => ({ value: f, label: f })),
                ]}
              />

              <LuxurySelect
                id="catalog-fit-select"
                name="fit"
                label="Silhouette Fit"
                ariaLabel="Filter by fit"
                value={fit}
                onChange={(val) => updateUrl({ fit: val, page: 1 })}
                options={[
                  { value: '', label: 'All Fits' },
                  ...(activeFilterOptions?.fits ?? []).map((f) => ({ value: f, label: f })),
                ]}
              />

              <LuxurySelect
                id="catalog-pattern-select"
                name="pattern"
                label="Pattern / Print"
                ariaLabel="Filter by pattern"
                value={pattern}
                onChange={(val) => updateUrl({ pattern: val, page: 1 })}
                options={[
                  { value: '', label: 'All Patterns' },
                  ...(activeFilterOptions?.patterns ?? []).map((p) => ({ value: p, label: p })),
                ]}
              />

              <LuxurySelect
                id="catalog-sleeve-select"
                name="sleeveLength"
                label="Sleeve Length"
                ariaLabel="Filter by sleeve length"
                value={sleeveLength}
                onChange={(val) => updateUrl({ sleeveLength: val, page: 1 })}
                options={[
                  { value: '', label: 'All Sleeves' },
                  ...(activeFilterOptions?.sleeveLengths ?? []).map((s) => ({ value: s, label: s })),
                ]}
              />

              <LuxurySelect
                id="catalog-occasion-select"
                name="occasion"
                label="Occasion"
                ariaLabel="Filter by occasion"
                value={occasion}
                onChange={(val) => updateUrl({ occasion: val, page: 1 })}
                options={[
                  { value: '', label: 'All Occasions' },
                  ...(activeFilterOptions?.occasions ?? []).map((o) => ({ value: o, label: o })),
                ]}
              />

              <LuxurySelect
                id="catalog-price-select"
                name="priceRange"
                label="Price Band"
                ariaLabel="Filter by price range"
                value={priceBandValue}
                onChange={(val) => {
                  const match = PRICE_RANGES.find((r) => `${r.min}-${r.max}` === val);
                  updateUrl({
                    minPrice: match?.min || null,
                    maxPrice: match?.max || null,
                    page: 1,
                  });
                }}
                options={[
                  { value: '', label: 'All Prices' },
                  ...PRICE_RANGES.map((r) => ({ value: `${r.min}-${r.max}`, label: r.label })),
                ]}
              />

              <LuxurySelect
                id="catalog-rating-select"
                name="minRating"
                label="Client Rating"
                ariaLabel="Filter by customer rating"
                value={minRating}
                onChange={(val) => updateUrl({ minRating: val, page: 1 })}
                options={[
                  { value: '', label: 'All Ratings' },
                  { value: '4', label: '4.0★ & above' },
                  { value: '3.5', label: '3.5★ & above' },
                  { value: '3', label: '3.0★ & above' },
                ]}
              />

              <LuxurySelect
                id="catalog-discount-select"
                name="minDiscount"
                label="Offer Discount"
                ariaLabel="Filter by discount"
                value={minDiscount}
                onChange={(val) => updateUrl({ minDiscount: val, page: 1 })}
                options={[
                  { value: '', label: 'All Discounts' },
                  { value: '20', label: '20% & above' },
                  { value: '25', label: '25% & above' },
                  { value: '30', label: '30% & above' },
                ]}
              />
            </div>
          </div>
        )}
      </div>

      {/* AI Search Processing Indicator */}
      {isAiSearchActive && isFetching && (
        <div
          aria-live="polite"
          className="mb-4 flex items-center gap-2.5 rounded-2xl border border-brand-200/80 bg-gradient-to-r from-[#E6F1FA]/80 via-[#FDFCFF] to-[#FDF1EA]/70 px-4 py-3 text-xs font-medium text-brand-900 shadow-xs"
        >
          <Sparkles className="h-3.5 w-3.5 animate-pulse text-peach-600" />
          <span>Consulting our wardrobe archives &amp; checking live variant sizes…</span>
        </div>
      )}

      {/* Atelier Stylist Understood Filter Chips */}
      {isAiSearchActive &&
        aiMeta &&
        (aiMeta.usedAi || aiMeta.fallbackUsed) &&
        (aiMeta.chips.length > 0 || aiMeta.ambiguous) && (
        <div
          aria-label="Atelier stylist curated filters"
          className="mb-5 rounded-2xl border border-brand-200/80 bg-gradient-to-r from-[#E8F1FA]/75 via-[#FDFCFF] to-[#FCEEE6]/65 px-4 py-3.5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-800 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white shadow-xs">
                <Sparkles className="h-3 w-3 text-peach-300" />
                {aiMeta.usedAi ? 'Atelier Stylist' : 'Smart Filter'}
              </span>
              <span className="text-xs italic text-ink-secondary">
                {aiMeta.ambiguous && aiMeta.clarificationHint
                  ? aiMeta.clarificationHint
                  : 'Tailored from your request across live fabric & size stock'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => updateUrl({ mode: 'traditional', dismissed: null, sort: 'newest', page: 1 })}
              className="text-[11px] font-medium text-brand-700 underline-offset-2 hover:underline"
            >
              Use exact keywords
            </button>
          </div>

          {aiMeta.chips.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <AnimatePresence mode="popLayout">
                {aiMeta.chips.map((chip) => (
                  <motion.button
                    key={chip.id}
                    type="button"
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={SNAPPY_SPRING}
                    onClick={() => handleDismissAiChip(chip)}
                    aria-label={`Remove ${chip.label}`}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium shadow-xs transition-colors ${
                      chip.source === 'inferred'
                        ? 'border-peach-300/85 bg-[#FFF6F1] text-brand-900 hover:border-peach-500 hover:bg-peach-100'
                        : 'border-brand-300 bg-[#FDFCFF] text-brand-900 hover:border-peach-400 hover:bg-peach-50/60'
                    }`}
                  >
                    <span>{chip.label}</span>
                    {chip.source === 'inferred' && (
                      <span className="rounded-full bg-peach-200/85 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-brand-900">
                        {chip.key === 'softPreference' ? 'Mood' : 'Stylist'}
                      </span>
                    )}
                    <X className="h-3 w-3 opacity-70" />
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}

      {/* AI Traditional Fallback Indicator */}
      {isAiSearchActive && aiMeta?.fallbackUsed && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-line-subtle bg-surface-card px-4 py-2.5 text-xs text-ink-secondary shadow-xs">
          <span>
            Curated catalog matches for <strong className="text-ink-primary">&ldquo;{q}&rdquo;</strong>
            {aiMeta.fallbackReason ? ' (instant rule-grounded fallback active)' : ''}.
          </span>
        </div>
      )}

      {/* Zero-Result Recovery Banner */}
      {aiMeta?.recovery?.occurred && (
        <div
          role="status"
          className="mb-5 rounded-2xl border border-peach-300/85 bg-gradient-to-r from-[#FFF7F2] via-[#FDFCFF] to-[#F3F8FD] px-4 py-3.5 text-xs text-ink-primary shadow-xs"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-peach-700">
            Closet Stylist Alternatives
          </p>
          <p className="mt-0.5 font-medium text-brand-900">{aiMeta.recovery.message}</p>
          {aiMeta.recovery.preservedConstraints.length > 0 && (
            <p className="mt-1 text-[11px] text-ink-secondary">
              Kept exact: {aiMeta.recovery.preservedConstraints.join(' · ')}
              {aiMeta.recovery.relaxedConstraints.length > 0 &&
                ` · Relaxed gently: ${aiMeta.recovery.relaxedConstraints.join(', ')}`}
            </p>
          )}
        </div>
      )}

      {/* Active Filter Chips — Snappy Timing */}
      {hasFilters && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <AnimatePresence mode="popLayout">
            {category && (
              <motion.button
                key="chip-cat"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ category: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Category: {category} <X className="h-3 w-3" />
              </motion.button>
            )}
            {size && (
              <motion.button
                key="chip-size"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ size: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Size: {size} <X className="h-3 w-3" />
              </motion.button>
            )}
            {color && (
              <motion.button
                key="chip-color"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ color: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Color: {color} <X className="h-3 w-3" />
              </motion.button>
            )}
            {fabric && (
              <motion.button
                key="chip-fabric"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ fabric: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Fabric: {fabric} <X className="h-3 w-3" />
              </motion.button>
            )}
            {fit && (
              <motion.button
                key="chip-fit"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ fit: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Fit: {fit} <X className="h-3 w-3" />
              </motion.button>
            )}
            {pattern && (
              <motion.button
                key="chip-pattern"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ pattern: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Pattern: {pattern} <X className="h-3 w-3" />
              </motion.button>
            )}
            {sleeveLength && (
              <motion.button
                key="chip-sleeve"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ sleeveLength: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Sleeve: {sleeveLength} <X className="h-3 w-3" />
              </motion.button>
            )}
            {occasion && (
              <motion.button
                key="chip-occasion"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ occasion: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Occasion: {occasion} <X className="h-3 w-3" />
              </motion.button>
            )}
            {(minPrice || maxPrice) && (
              <motion.button
                key="chip-price"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ minPrice: null, maxPrice: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Price: {PRICE_RANGES.find((r) => `${r.min}-${r.max}` === priceBandValue)?.label || 'Custom'} <X className="h-3 w-3" />
              </motion.button>
            )}
            {minRating && (
              <motion.button
                key="chip-rating"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ minRating: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Rating: {minRating}★+ <X className="h-3 w-3" />
              </motion.button>
            )}
            {minDiscount && (
              <motion.button
                key="chip-discount"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ minDiscount: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Discount: {minDiscount}%+ <X className="h-3 w-3" />
              </motion.button>
            )}
            {inStock && (
              <motion.button
                key="chip-instock"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ inStock: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                In Stock Only <X className="h-3 w-3" />
              </motion.button>
            )}
            {newArrival && (
              <motion.button
                key="chip-newarrival"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ newArrival: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                New Arrivals <X className="h-3 w-3" />
              </motion.button>
            )}
            {featured && (
              <motion.button
                key="chip-featured"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ featured: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Featured Edit <X className="h-3 w-3" />
              </motion.button>
            )}
            {bestSeller && (
              <motion.button
                key="chip-bestseller"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => updateUrl({ bestSeller: null, page: 1 })}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Best Sellers <X className="h-3 w-3" />
              </motion.button>
            )}
            {q && (
              <motion.button
                key="chip-q"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                onClick={() => {
                  setSearchInput('');
                  updateUrl({ q: null, page: 1 });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary shadow-xs transition-colors hover:border-peach-400 hover:bg-peach-50/70"
              >
                Search: &ldquo;{q}&rdquo; <X className="h-3 w-3" />
              </motion.button>
            )}
          </AnimatePresence>
          <button onClick={clearAll} className="ml-2 text-xs font-semibold text-brand-700 underline hover:text-peach-600">
            Clear All
          </button>
        </div>
      )}

      {!catalog && isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : catalog?.data && catalog.data.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4">
            {catalog.data.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.28), ease: LUXURY_EASE }}
              >
                <ProductCard product={product} priority={idx < 2} />
              </motion.div>
            ))}
          </div>

          {catalog.meta.totalPages > 1 && (
            <div className="mt-14 flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => updateUrl({ page: page - 1 })}
                className="rounded-lg border border-line-default bg-surface-card px-5 py-2.5 text-xs uppercase tracking-wider transition-colors hover:border-brand-500 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-ink-secondary">
                Page {page} of {catalog.meta.totalPages}
              </span>
              <button
                disabled={page >= catalog.meta.totalPages}
                onClick={() => updateUrl({ page: page + 1 })}
                className="rounded-lg border border-line-default bg-surface-card px-5 py-2.5 text-xs uppercase tracking-wider transition-colors hover:border-brand-500 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-line-subtle av-glass-surface py-20 text-center shadow-xs">
          <p className="font-display text-xl text-ink-primary">No garments match your filters</p>
          <p className="mx-auto mt-2 max-w-md text-xs text-ink-secondary">
            {isAiSearchActive
              ? 'Try removing one of the AI-understood chips above or adjusting your price and size limits.'
              : 'Try broadening your search terms or clearing active catalog filters.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {isAiSearchActive && dismissed && (
              <button
                type="button"
                onClick={() => updateUrl({ dismissed: null, page: 1 })}
                className="rounded-lg border border-brand-300 bg-brand-50 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-brand-800 transition-colors hover:bg-brand-100"
              >
                Restore AI Filters
              </button>
            )}
            <button
              onClick={clearAll}
              className="rounded-lg border border-peach-400 bg-peach-50 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-peach-600 transition-colors hover:bg-peach-100"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-6 py-12 text-sm text-ink-secondary">Loading catalog...</div>}>
      <ProductsCatalogContent />
    </Suspense>
  );
}
