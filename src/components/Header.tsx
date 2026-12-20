'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ShoppingBag, User, Heart, Menu, X, ChevronDown, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/lib/api';
import { BOUNCE_SPRING, LUXURY_EASE, SNAPPY_SPRING, useCartFlyStore } from '@/lib/motion';
import { useCartStore } from '@/store/cart';
import { useStoreProfile } from '@/lib/useStoreProfile';
import { AvLogo } from '@/components/av-ui';

interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  children?: CategoryNode[];
}

interface SearchSuggestion {
  id: string;
  title: string;
  slug: string;
  coverImageUrl: string | null;
}

export function Header() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const { cart, openDrawer } = useCartStore();
  const bagPulseKey = useCartFlyStore((s) => s.bagPulseKey);
  const profile = useStoreProfile();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(searchQuery.trim()), 220);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setActiveMega(null);
        setMobileOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const { data: categories } = useQuery({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const res = await api.get<{ data: CategoryNode[] }>('/categories');
      return res.data.data;
    },
  });

  const { data: suggestions } = useQuery({
    queryKey: ['search-suggestions', debouncedQ],
    queryFn: async () => {
      if (debouncedQ.length < 2) return [];
      const res = await api.get<{ data: SearchSuggestion[] }>(
        `/search/suggestions?q=${encodeURIComponent(debouncedQ)}`,
      );
      return res.data.data;
    },
    enabled: searchOpen && debouncedQ.length >= 2,
  });

  const navLinks: CategoryNode[] = categories?.slice(0, 5) ?? [
    { id: '1', name: 'Men', slug: 'men', children: [] },
    { id: '2', name: 'Women', slug: 'women', children: [] },
    { id: '3', name: 'Kids', slug: 'kids', children: [] },
  ];

  const activeCategory = navLinks.find((c) => c.id === activeMega);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      <header
        onMouseLeave={() => {
          setActiveMega(null);
          setHoveredNav(null);
        }}
        className="sticky top-0 z-40 border-b border-line-subtle bg-surface-primary/95 backdrop-blur-md"
      >
        <div className="bg-brand-900 px-3 py-1.5 text-center text-[10px] uppercase tracking-[0.14em] text-ink-inverse sm:px-4 sm:text-[11px] sm:tracking-[0.18em]">
          {profile.announcementBar}
        </div>

        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-3 sm:h-16 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 lg:hidden">
            <motion.button
              whileTap={{ scale: 0.9 }}
              transition={SNAPPY_SPRING}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="rounded-md p-2 text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.button>
          </div>

          <nav aria-label="Main Navigation" className="hidden items-center gap-7 lg:flex">
            {navLinks.map((cat) => (
              <div
                key={cat.id}
                onMouseEnter={() => {
                  setHoveredNav(cat.id);
                  setActiveMega(cat.children?.length ? cat.id : null);
                }}
                className="relative flex items-center"
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  onClick={() => setActiveMega(null)}
                  className="inline-flex items-center gap-1 py-5 text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary transition-colors hover:text-ink-primary"
                >
                  {cat.name}
                  {cat.children && cat.children.length > 0 && (
                    <ChevronDown
                      className={`h-3 w-3 opacity-60 transition-transform duration-200 ${
                        activeMega === cat.id ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </Link>
                {/* Secondary Action: sliding gold underline */}
                {hoveredNav === cat.id && (
                  <motion.span
                    layoutId="storefront-nav-underline"
                    transition={SNAPPY_SPRING}
                    className="absolute inset-x-0 bottom-3.5 h-[1.5px] rounded-full bg-[#C5A059]"
                  />
                )}
              </div>
            ))}
            <div
              className="relative"
              onMouseEnter={() => {
                setHoveredNav('new-arrivals');
                setActiveMega(null);
              }}
            >
              <Link
                href="/products?newArrival=true"
                className="block py-5 text-xs font-medium uppercase tracking-[0.14em] text-brand-500 transition-colors hover:text-brand-700"
              >
                New Arrivals
              </Link>
              {hoveredNav === 'new-arrivals' && (
                <motion.span
                  layoutId="storefront-nav-underline"
                  transition={SNAPPY_SPRING}
                  className="absolute inset-x-0 bottom-3.5 h-[1.5px] rounded-full bg-[#C5A059]"
                />
              )}
            </div>
          </nav>

          <Link href="/" aria-label="AV Brothers Home" className="shrink-0 transition-opacity hover:opacity-85">
            <span className="sm:hidden">
              <AvLogo size="sm" theme="dark" />
            </span>
            <span className="hidden sm:inline-flex">
              <AvLogo size="md" theme="dark" />
            </span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-3.5">
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              transition={SNAPPY_SPRING}
              onClick={() => setSearchOpen(true)}
              aria-label="Open Search"
              className="rounded-md p-1.5 text-ink-primary transition-colors hover:bg-surface-secondary hover:text-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
            >
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </motion.button>
            <Link
              href="/account/wishlist"
              aria-label="Wishlist"
              className="hidden rounded-md p-1.5 text-ink-primary transition-colors hover:bg-surface-secondary hover:text-brand-500 sm:block"
            >
              <Heart className="h-5 w-5" strokeWidth={1.5} />
            </Link>
            <Link
              href="/account"
              aria-label="Account"
              className="rounded-md p-1.5 text-ink-primary transition-colors hover:bg-surface-secondary hover:text-brand-500"
            >
              <User className="h-5 w-5" strokeWidth={1.5} />
            </Link>
            <motion.button
              id="av-header-bag"
              key={`bag-btn-${bagPulseKey}`}
              animate={
                bagPulseKey > 0
                  ? { scaleX: [1, 1.18, 0.92, 1.05, 1], scaleY: [1, 0.86, 1.12, 0.97, 1] }
                  : undefined
              }
              whileHover={{ scale: 1.05 }}
              whileTap={{ scaleX: 1.08, scaleY: 0.9 }}
              transition={BOUNCE_SPRING}
              onClick={openDrawer}
              aria-label="Open Cart"
              className="relative flex items-center gap-1.5 rounded-md p-1.5 text-ink-primary transition-colors hover:bg-surface-secondary hover:text-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
              {(cart?.itemCount ?? 0) > 0 && (
                <motion.span
                  key={`badge-${cart?.itemCount}-${bagPulseKey}`}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: [0.6, 1.28, 0.95, 1] }}
                  transition={BOUNCE_SPRING}
                  className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-700 px-1 text-[10px] font-medium text-ink-inverse"
                >
                  {cart?.itemCount}
                </motion.span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Desktop Animated Mega Menu (Pose-to-Pose + Follow-Through Columns) */}
        <AnimatePresence>
          {activeCategory && activeCategory.children && activeCategory.children.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: LUXURY_EASE }}
              className="hidden border-t border-line-subtle bg-surface-primary shadow-xl lg:block"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-8 py-8">
                <div className="col-span-4 border-r border-line-subtle pr-8">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-brand-500">Collection</p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-ink-primary">
                    {activeCategory.name}
                  </h3>
                  {activeCategory.description && (
                    <p className="mt-2 text-sm text-ink-secondary">{activeCategory.description}</p>
                  )}
                  <Link
                    href={`/products?category=${activeCategory.slug}`}
                    onClick={() => setActiveMega(null)}
                    className="group/cta mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-700 hover:text-brand-900"
                  >
                    Shop All {activeCategory.name}{' '}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:translate-x-1" />
                  </Link>
                </div>
                <div className="col-span-8 grid grid-cols-3 gap-6">
                  {activeCategory.children.map((sub, idx) => (
                    <motion.div
                      key={sub.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: idx * 0.035, ease: LUXURY_EASE }}
                    >
                      <Link
                        href={`/products?category=${sub.slug}`}
                        onClick={() => setActiveMega(null)}
                        className="text-sm font-medium text-ink-primary hover:text-brand-600"
                      >
                        {sub.name}
                      </Link>
                      {sub.children && sub.children.length > 0 && (
                        <ul className="mt-2 space-y-1.5">
                          {sub.children.map((leaf) => (
                            <li key={leaf.id}>
                              <Link
                                href={`/products?category=${leaf.slug}`}
                                onClick={() => setActiveMega(null)}
                                className="text-xs text-ink-secondary hover:text-ink-primary"
                              >
                                {leaf.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer Navigation */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: LUXURY_EASE }}
              className="overflow-hidden border-t border-line-subtle bg-surface-primary px-6 py-6 lg:hidden"
            >
              <nav className="flex flex-col gap-4">
                {navLinks.map((cat, idx) => (
                  <motion.div
                    key={cat.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.04, ease: LUXURY_EASE }}
                    className="border-b border-line-subtle pb-3"
                  >
                    <Link
                      href={`/products?category=${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="block text-sm font-semibold uppercase tracking-[0.12em] text-ink-primary"
                    >
                      {cat.name}
                    </Link>
                    {cat.children && cat.children.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-3 pl-2">
                        {cat.children.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/products?category=${sub.slug}`}
                            onClick={() => setMobileOpen(false)}
                            className="text-xs text-ink-secondary hover:text-ink-primary"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
                <Link
                  href="/products?newArrival=true"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-500"
                >
                  New Arrivals
                </Link>
                <Link
                  href="/account/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium text-ink-secondary"
                >
                  Wishlist
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Search Overlay Modal (Staging the Focus + Snappy Suggestions) */}
      <AnimatePresence>
        {searchOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search Catalog"
            className="fixed inset-0 z-50 flex flex-col"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: LUXURY_EASE }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={SNAPPY_SPRING}
              className="relative z-10 w-full rounded-b-2xl border-b border-line-subtle bg-surface-primary px-6 py-8 shadow-2xl"
            >
              <div className="mx-auto max-w-3xl">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-500">
                    Search AV Brothers
                  </span>
                  <motion.button
                    whileHover={{ rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    transition={SNAPPY_SPRING}
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close Search"
                    className="rounded-md p-1 text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary"
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </div>

                <form onSubmit={handleSearchSubmit} className="mt-4 flex gap-3">
                  <input
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search coats, poplin shirts, selvedge denim..."
                    className="flex-1 border-b-2 border-brand-900 bg-transparent py-3 font-display text-xl text-ink-primary placeholder:text-ink-muted focus:outline-none"
                  />
                  <motion.button
                    whileTap={{ scaleX: 1.03, scaleY: 0.94 }}
                    transition={SNAPPY_SPRING}
                    type="submit"
                    className="rounded-md bg-brand-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-700"
                  >
                    Search
                  </motion.button>
                </form>

                {debouncedQ.length >= 2 && suggestions && (
                  <div className="mt-6">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                      Suggestions
                    </p>
                    {suggestions.length > 0 ? (
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {suggestions.map((item, idx) => (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.18, delay: idx * 0.03, ease: LUXURY_EASE }}
                          >
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center gap-3 rounded-xl border border-line-subtle bg-white p-2.5 transition-all hover:border-brand-700 hover:shadow-sm"
                            >
                              <div className="h-14 w-11 flex-shrink-0 overflow-hidden rounded-lg bg-surface-secondary">
                                {item.coverImageUrl && (
                                  <img
                                    src={item.coverImageUrl}
                                    alt={item.title}
                                    className="h-full w-full object-cover"
                                  />
                                )}
                              </div>
                              <span className="text-sm font-medium text-ink-primary">{item.title}</span>
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-ink-secondary">
                        No matching garments found for &ldquo;{debouncedQ}&rdquo;.
                      </p>
                    )}
                  </div>
                )}

                {debouncedQ.length < 2 && (
                  <div className="mt-6 flex flex-wrap items-center gap-2">
                    <span className="mr-2 text-xs text-ink-muted">Popular:</span>
                    {['Overcoat', 'Hoodie', 'Poplin Shirt', 'Denim', 'Merino'].map((term) => (
                      <motion.button
                        key={term}
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.95 }}
                        transition={SNAPPY_SPRING}
                        onClick={() => {
                          setSearchOpen(false);
                          router.push(`/products?q=${encodeURIComponent(term)}`);
                        }}
                        className="rounded-md border border-line-default bg-white px-3 py-1 text-xs text-ink-secondary transition-colors hover:border-brand-700 hover:text-ink-primary"
                      >
                        {term}
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
            <div className="relative z-10 flex-1" onClick={() => setSearchOpen(false)} />
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
