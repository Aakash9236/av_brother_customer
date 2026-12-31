'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  ShoppingBag,
  User,
  Heart,
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Tag,
  Check,
  MapPin,
  Mic,
  History,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { api, formatINR } from '@/lib/api';
import {
  AI_EXAMPLE_PROMPTS,
  buildCatalogSearchUrl,
  findSiteCommandShortcuts,
  looksLikeNaturalLanguageQuery,
} from '@/lib/searchIntent';
import { BOUNCE_SPRING, LUXURY_EASE, SNAPPY_SPRING, useCartFlyStore } from '@/lib/motion';
import { useCartStore } from '@/store/cart';
import { useToastStore } from '@/store/toast';
import { useStoreProfile } from '@/lib/useStoreProfile';
import { AvLogo, CountryHeritageBadge } from '@/components/av-ui';

interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  children?: CategoryNode[];
}

interface SearchSuggestion {
  id: string;
  title: string;
  slug: string;
  coverImageUrl: string | null;
  minPricePaise?: number;
  maxDiscountPercent?: number;
  avgRating?: number;
}

const DEPARTMENT_LOOKBOOK: Record<string, { badge: string; image: string; caption: string }> = {
  men: {
    badge: 'Menswear Atelier',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=720&q=80',
    caption: 'Everyday tees, crisp shirts, denim & layered essentials',
  },
  women: {
    badge: 'Womenswear Edit',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=720&q=80',
    caption: 'Breathable organic drapes, poplin co-ords & evening silhouettes',
  },
  kids: {
    badge: 'Junior Comfort',
    image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=720&q=80',
    caption: 'Pre-washed combed cotton sets built for everyday movement',
  },
};

const DEFAULT_LOOKBOOK = {
  badge: 'Seasonal Showcase',
  image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=720&q=80',
  caption: 'Architectural Indian luxury apparel crafted in small batches',
};

const CURATED_FABRICS = ['Cotton', 'Linen', 'Wool Blend'];
const CURATED_FITS = ['Regular Fit', 'Relaxed Fit', 'Slim Fit'];
const TRENDING_SEARCHES = ['Supima Cotton', 'Linen Shirt', 'Oversized Tee', 'Kurti', 'Merino'];

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [inlineSearchFocused, setInlineSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [copiedPromo, setCopiedPromo] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [searchSource, setSearchSource] = useState<'text' | 'voice'>('text');
  const [pincodeOpen, setPincodeOpen] = useState(false);
  const [pincodeInput, setPincodeInput] = useState('');
  const [savedPincode, setSavedPincode] = useState<{ pincode: string; estimatedDays: string } | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);
  const { cart, openDrawer } = useCartStore();
  const showToast = useToastStore((s) => s.show);
  const bagPulseKey = useCartFlyStore((s) => s.bagPulseKey);
  const profile = useStoreProfile();
  const inlineSearchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const storedRecent = localStorage.getItem('av_recent_searches');
      if (storedRecent) setRecentSearches(JSON.parse(storedRecent));
      const storedPin = localStorage.getItem('av_delivery_pincode');
      const storedEta = localStorage.getItem('av_delivery_eta');
      if (storedPin && /^\d{6}$/.test(storedPin)) {
        setPincodeInput(storedPin);
        setSavedPincode({ pincode: storedPin, estimatedDays: storedEta || '3-5 business days' });
      }
      const win = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
      if (win.SpeechRecognition || win.webkitSpeechRecognition) {
        setVoiceSupported(true);
      }
    } catch {
      // Ignore client storage issues
    }
  }, []);

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem('av_recent_searches', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem('av_recent_searches');
    } catch {
      // Ignore
    }
  };

  const startVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      const rec = new SpeechRec();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      setVoiceListening(true);
      rec.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript?.trim();
        if (spoken) {
          setSearchQuery(spoken);
          setSearchSource('voice');
          recordSearch(spoken);
          setSearchOpen(false);
          setInlineSearchFocused(false);
          setMobileOpen(false);
          showToast(`Searching "${spoken}" with AI`, 'info');
          router.push(buildCatalogSearchUrl(spoken, { source: 'voice' }));
        }
      };
      rec.onerror = () => {
        setVoiceListening(false);
        showToast('Could not capture voice search', 'error');
      };
      rec.onend = () => setVoiceListening(false);
      rec.start();
    } catch {
      setVoiceListening(false);
    }
  };

  const handleUtilityPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincodeInput.trim();
    if (!/^\d{6}$/.test(clean)) {
      showToast('Enter a valid 6-digit Indian PIN code', 'error');
      return;
    }
    setCheckingPin(true);
    try {
      const res = await api.get<{ data: { serviceable: boolean; estimatedDays?: string | null } }>(
        `/shipping/serviceability?pincode=${clean}`,
      );
      const data = res.data.data;
      if (!data.serviceable) {
        showToast('PIN code not serviceable yet', 'error');
      } else {
        const eta = data.estimatedDays || '3-5 business days';
        setSavedPincode({ pincode: clean, estimatedDays: eta });
        localStorage.setItem('av_delivery_pincode', clean);
        localStorage.setItem('av_delivery_eta', eta);
        setPincodeOpen(false);
        showToast(`Delivery to ${clean} verified (${eta})`, 'success');
      }
    } catch {
      showToast('Unable to verify PIN code right now', 'error');
    } finally {
      setCheckingPin(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(searchQuery.trim()), 220);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setInlineSearchFocused(false);
        setActiveMega(null);
        setMobileOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !target?.isContentEditable) {
          e.preventDefault();
          const inlineEl = document.getElementById('header-inline-search') as HTMLInputElement | null;
          if (inlineEl && inlineEl.offsetParent !== null) {
            inlineEl.focus();
            setInlineSearchFocused(true);
          } else {
            setSearchOpen(true);
          }
        }
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (inlineSearchRef.current && !inlineSearchRef.current.contains(e.target as Node)) {
        setInlineSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const { data: categories } = useQuery({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const res = await api.get<{ data: CategoryNode[] }>('/categories');
      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const searchActive = searchOpen || inlineSearchFocused;
  const { data: suggestions } = useQuery({
    queryKey: ['search-suggestions', debouncedQ],
    queryFn: async () => {
      if (debouncedQ.length < 2) return [];
      const res = await api.get<{ data: SearchSuggestion[] }>(
        `/search/suggestions?q=${encodeURIComponent(debouncedQ)}`,
      );
      return res.data.data;
    },
    enabled: searchActive && debouncedQ.length >= 2,
  });

  const navLinks: CategoryNode[] = categories?.slice(0, 4) ?? [
    { id: '1', name: 'Men', slug: 'men', children: [] },
    { id: '2', name: 'Women', slug: 'women', children: [] },
    { id: '3', name: 'Kids', slug: 'kids', children: [] },
  ];

  const activeCategory = navLinks.find((c) => c.id === activeMega);

  const { data: trendingData } = useQuery({
    queryKey: ['search-trending-terms'],
    queryFn: async () => {
      const res = await api.get<{ data: { terms: string[] } }>('/search/trending');
      return res.data.data.terms;
    },
    staleTime: 300_000,
  });

  const trendingTerms = trendingData?.length ? trendingData : TRENDING_SEARCHES;
  const isNaturalLanguage = looksLikeNaturalLanguageQuery(searchQuery);
  const siteShortcuts = findSiteCommandShortcuts(debouncedQ);

  const navigateSearch = (rawTerm: string, forceAi?: boolean) => {
    const clean = rawTerm.trim();
    if (!clean) return;
    recordSearch(clean);
    setSearchOpen(false);
    setInlineSearchFocused(false);
    setMobileOpen(false);
    const url = buildCatalogSearchUrl(clean, { source: searchSource, forceAi });
    setSearchSource('text');
    router.push(url);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateSearch(searchQuery);
  };

  const handleCopyWelcomeCode = async () => {
    try {
      await navigator.clipboard?.writeText('WELCOME10');
      setCopiedPromo(true);
      showToast('Code WELCOME10 copied to clipboard', 'success');
      window.setTimeout(() => setCopiedPromo(false), 2000);
    } catch {
      showToast('Use code WELCOME10 at checkout', 'info');
    }
  };

  const lookbook = activeCategory
    ? DEPARTMENT_LOOKBOOK[activeCategory.slug.toLowerCase()] ?? {
        ...DEFAULT_LOOKBOOK,
        badge: `${activeCategory.name} Edit`,
        image: activeCategory.imageUrl || DEFAULT_LOOKBOOK.image,
        caption: activeCategory.description || DEFAULT_LOOKBOOK.caption,
      }
    : DEFAULT_LOOKBOOK;

  return (
    <>
      <header
        onMouseLeave={() => {
          setActiveMega(null);
          setHoveredNav(null);
        }}
        className={`sticky top-0 z-40 border-b border-line-subtle bg-[#F8FAFE]/95 backdrop-blur-md transition-shadow duration-200 ${
          scrolled ? 'shadow-atelier' : 'shadow-xs'
        }`}
      >
        {/* Top Utility & Promo Strip */}
        <div className="border-b border-line-subtle/80 bg-gradient-to-r from-[#DCECF7] via-[#F4F0FA] to-[#FCE4D8]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-1.5 text-[10px] sm:px-6 sm:text-[11px] lg:px-8">
            <div className="flex min-w-0 flex-1 items-center justify-center gap-2 font-semibold uppercase tracking-[0.11em] text-ink-primary sm:tracking-[0.13em] lg:justify-start">
              <span className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-peach-600 sm:inline-block" />
              <span className="truncate text-center leading-snug lg:text-left">{profile.announcementBar}</span>
              <CountryHeritageBadge
                label="India · Est. 2011"
                theme="dark"
                compact
                className="hidden shrink-0 border-l border-line-default/80 pl-2.5 xl:inline-flex"
              />
              <button
                type="button"
                onClick={handleCopyWelcomeCode}
                title="Copy coupon WELCOME10"
                className="hidden items-center gap-1 rounded-full border border-peach-400/70 bg-peach-100/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-brand-900 transition-colors hover:bg-peach-200 sm:inline-flex"
              >
                {copiedPromo ? (
                  <>
                    <Check className="h-3 w-3 text-brand-700" /> Copied
                  </>
                ) : (
                  <>
                    <Tag className="h-3 w-3 text-peach-700" /> WELCOME10
                  </>
                )}
              </button>
            </div>

            <div className="relative hidden items-center gap-4 text-[11px] font-medium text-ink-secondary lg:flex">
              <button
                type="button"
                onClick={() => setPincodeOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full border border-brand-200/80 bg-surface-card/70 px-2.5 py-0.5 text-[11px] text-ink-primary transition-colors hover:border-brand-500 hover:text-brand-800"
              >
                <MapPin className="h-3 w-3 text-brand-600" />
                {savedPincode ? `Deliver to ${savedPincode.pincode}` : 'Check PIN ETA'}
              </button>
              {pincodeOpen && (
                <form
                  onSubmit={handleUtilityPincode}
                  className="absolute right-0 top-full z-50 mt-1.5 flex items-center gap-1.5 rounded-xl border border-line-subtle bg-surface-card p-2 shadow-atelier"
                >
                  <input
                    type="text"
                    maxLength={6}
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit PIN"
                    aria-label="Enter 6-digit delivery PIN code"
                    className="h-8 w-32 rounded-lg border border-line-default bg-surface-primary px-2.5 text-xs text-ink-primary focus:border-brand-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={checkingPin}
                    className="h-8 rounded-lg bg-brand-700 px-3 text-[11px] font-semibold text-white hover:bg-brand-900 disabled:opacity-50"
                  >
                    {checkingPin ? '...' : 'Apply'}
                  </button>
                </form>
              )}
              <span className="text-line-default">·</span>
              <Link
                href="/account/orders"
                className="inline-flex items-center gap-1 transition-colors hover:text-brand-700"
              >
                Track Order
              </Link>
              <span className="text-line-default">·</span>
              <Link href="/size-guide" className="transition-colors hover:text-brand-700">
                Size Guide
              </Link>
              <span className="text-line-default">·</span>
              <Link href="/contact" className="transition-colors hover:text-brand-700">
                Concierge
              </Link>
            </div>
          </div>
        </div>

        {/* Main Flagship Fashion Bar */}
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-3 sm:h-[72px] sm:px-6 lg:gap-5 lg:px-8">
          {/* Mobile Menu Toggle + Brand Anchor */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:border-r lg:border-line-subtle/80 lg:pr-5">
            <motion.button
              whileTap={{ scale: 0.9 }}
              transition={SNAPPY_SPRING}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="rounded-lg p-2 text-ink-primary hover:bg-surface-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.button>

            <Link
              href="/"
              aria-label="VastraVita Home"
              className="inline-flex shrink-0 items-center transition-opacity hover:opacity-90"
            >
              <span className="xl:hidden">
                <AvLogo size="sm" theme="dark" />
              </span>
              <span className="hidden xl:inline-flex">
                <AvLogo size="md" theme="dark" subtitle="India · Since 2011" />
              </span>
            </Link>
          </div>

          {/* Primary Fashion Department Links (Desktop) */}
          <nav aria-label="Main Navigation" className="hidden shrink-0 items-center gap-4 lg:flex xl:gap-5">
            {navLinks.map((cat) => (
              <div
                key={cat.id}
                onMouseEnter={() => {
                  setHoveredNav(cat.id);
                  setActiveMega(cat.id);
                }}
                className="relative flex shrink-0 items-center"
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  onClick={() => setActiveMega(null)}
                  className="inline-flex whitespace-nowrap items-center gap-1 py-5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-primary transition-colors hover:text-brand-700"
                >
                  {cat.name}
                  <ChevronDown
                    className={`h-3 w-3 opacity-60 transition-transform duration-200 ${
                      activeMega === cat.id ? 'rotate-180 text-peach-600 opacity-100' : ''
                    }`}
                  />
                </Link>
                {hoveredNav === cat.id && (
                  <motion.span
                    layoutId="storefront-nav-underline"
                    transition={SNAPPY_SPRING}
                    className="absolute inset-x-0 bottom-3.5 h-[2px] rounded-full bg-gradient-to-r from-[#72A3C7] via-[#9DC5E2] to-[#EC8C67]"
                  />
                )}
              </div>
            ))}

            <div
              className="relative shrink-0"
              onMouseEnter={() => {
                setHoveredNav('new-arrivals');
                setActiveMega(null);
              }}
            >
              <Link
                href="/products?newArrival=true"
                className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-peach-100/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.11em] text-peach-700 transition-colors hover:bg-peach-200"
              >
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>New In</span>
              </Link>
              {hoveredNav === 'new-arrivals' && (
                <motion.span
                  layoutId="storefront-nav-underline"
                  transition={SNAPPY_SPRING}
                  className="absolute inset-x-2 -bottom-1.5 h-[2px] rounded-full bg-gradient-to-r from-[#72A3C7] to-[#EC8C67]"
                />
              )}
            </div>

            <div
              className="relative hidden shrink-0 2xl:block"
              onMouseEnter={() => {
                setHoveredNav('best-sellers');
                setActiveMega(null);
              }}
            >
              <Link
                href="/products?bestSeller=true"
                className="block whitespace-nowrap py-5 text-xs font-medium uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:text-ink-primary"
              >
                Best Sellers
              </Link>
              {hoveredNav === 'best-sellers' && (
                <motion.span
                  layoutId="storefront-nav-underline"
                  transition={SNAPPY_SPRING}
                  className="absolute inset-x-0 bottom-3.5 h-[2px] rounded-full bg-gradient-to-r from-[#72A3C7] to-[#EC8C67]"
                />
              )}
            </div>

            <div
              className="relative shrink-0"
              onMouseEnter={() => {
                setHoveredNav('our-craft');
                setActiveMega(null);
              }}
            >
              <Link
                href="/about"
                aria-current={pathname === '/about' ? 'page' : undefined}
                className={`block whitespace-nowrap py-5 text-xs uppercase tracking-[0.12em] transition-colors hover:text-ink-primary ${
                  pathname === '/about' ? 'font-semibold text-brand-700' : 'font-medium text-ink-secondary'
                }`}
              >
                Craft
              </Link>
              {hoveredNav === 'our-craft' && (
                <motion.span
                  layoutId="storefront-nav-underline"
                  transition={SNAPPY_SPRING}
                  className="absolute inset-x-0 bottom-3.5 h-[2px] rounded-full bg-gradient-to-r from-[#72A3C7] to-[#EC8C67]"
                />
              )}
            </div>
          </nav>

          {/* Inline Live Search Pill (Desktop & Tablet) */}
          <div ref={inlineSearchRef} className="relative hidden min-w-[190px] flex-1 max-w-[290px] xl:max-w-[330px] md:block">
            <form
              onSubmit={handleSearchSubmit}
              className={`flex min-w-0 items-center gap-2 rounded-full border bg-gradient-to-r from-[#F3F8FD] via-[#FDFCFF] to-[#FFF6F1] px-3 py-1.5 transition-[border-color,box-shadow,background-color] ${
                inlineSearchFocused || isNaturalLanguage
                  ? 'border-brand-500 shadow-powderGlow'
                  : 'border-brand-200/90 hover:border-brand-400'
              }`}
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-brand-600" strokeWidth={1.85} />
              <input
                id="header-inline-search"
                name="q"
                value={searchQuery}
                onFocus={() => {
                  setInlineSearchFocused(true);
                  setActiveMega(null);
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchSource('text');
                }}
                placeholder="Ask AI or search..."
                aria-label="Search garments or ask AI"
                className="min-w-0 flex-1 bg-transparent text-xs text-ink-primary placeholder:text-ink-secondary/75 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (searchQuery.trim()) {
                    navigateSearch(searchQuery, true);
                  } else {
                    setSearchOpen(true);
                  }
                }}
                title={
                  isNaturalLanguage
                    ? 'Run Smart AI Search'
                    : 'AI Search enabled — describe fabric, occasion, size, or budget (⌘K)'
                }
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider transition-all ${
                  isNaturalLanguage
                    ? 'border-brand-700 bg-brand-700 text-white shadow-xs hover:bg-brand-900'
                    : 'border-brand-200/90 bg-gradient-to-r from-[#E3F0FA] to-[#FCE4D8] text-brand-900 hover:border-brand-400'
                }`}
              >
                <Sparkles
                  className={`h-2.5 w-2.5 ${isNaturalLanguage ? 'text-peach-300' : 'text-peach-600'}`}
                />
                <span>AI</span>
              </button>
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="rounded-full p-0.5 text-ink-muted hover:text-ink-primary"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : voiceSupported ? (
                <button
                  type="button"
                  onClick={startVoiceSearch}
                  aria-label="Voice Search"
                  title="Voice Search (AI)"
                  className={`rounded-full p-1 transition-colors ${
                    voiceListening
                      ? 'animate-pulse bg-peach-200 text-brand-900'
                      : 'text-ink-muted hover:text-brand-700'
                  }`}
                >
                  <Mic className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </form>

            {/* Instant Search Autocomplete Dropdown */}
            <AnimatePresence>
              {inlineSearchFocused && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16, ease: LUXURY_EASE }}
                  className="absolute right-0 top-full z-50 mt-2 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line-subtle bg-[#FDFCFF] p-4 shadow-atelier sm:w-[380px]"
                >
                  {debouncedQ.length >= 2 ? (
                    <div className="space-y-3">
                      {siteShortcuts.length > 0 && (
                        <div className="border-b border-line-subtle/80 pb-2.5">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-peach-600">
                            Quick Atelier Links
                          </p>
                          <div className="mt-1.5 space-y-1">
                            {siteShortcuts.map((item) => (
                              <Link
                                key={item.id}
                                href={item.href}
                                onClick={() => setInlineSearchFocused(false)}
                                className="flex items-center justify-between gap-2 rounded-xl border border-brand-200/70 bg-gradient-to-r from-[#F3F8FD] to-[#FFF7F2] px-3 py-2 transition-colors hover:border-brand-400"
                              >
                                <div className="min-w-0">
                                  <span className="block truncate text-xs font-semibold text-brand-900">
                                    {item.title}
                                  </span>
                                  <span className="block truncate text-[10px] text-ink-secondary">
                                    {item.subtitle}
                                  </span>
                                </div>
                                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-700" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                      {suggestions && suggestions.length > 0 ? (
                        <div className="space-y-2">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                            Matching Pieces
                          </p>
                          {suggestions.slice(0, 5).map((item) => (
                            <Link
                              key={item.id}
                              href={`/products/${item.slug}`}
                              onClick={() => {
                                recordSearch(debouncedQ);
                                setInlineSearchFocused(false);
                              }}
                              className="flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-surface-secondary"
                            >
                              <div className="h-11 w-9 shrink-0 overflow-hidden rounded-md bg-surface-secondary">
                                {item.coverImageUrl && (
                                  <img
                                    src={item.coverImageUrl}
                                    alt={item.title}
                                    className="h-full w-full object-cover"
                                  />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-medium text-ink-primary">
                                  {item.title}
                                </span>
                                {(item.minPricePaise ?? 0) > 0 && (
                                  <span className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-ink-secondary">
                                    <strong className="text-brand-800">{formatINR(item.minPricePaise!)}</strong>
                                    {(item.maxDiscountPercent ?? 0) > 0 && (
                                      <span className="rounded bg-peach-200 px-1 text-[9px] font-bold text-brand-900">
                                        -{item.maxDiscountPercent}%
                                      </span>
                                    )}
                                    {(item.avgRating ?? 0) > 0 && (
                                      <span className="text-[10px] text-amber-600">★ {item.avgRating!.toFixed(1)}</span>
                                    )}
                                  </span>
                                )}
                              </div>
                            </Link>
                          ))}
                          <button
                            type="button"
                            onClick={handleSearchSubmit}
                            className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-50 py-2 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                          >
                            {isNaturalLanguage && <Sparkles className="h-3 w-3 text-peach-600" />}
                            <span>
                              {isNaturalLanguage
                                ? `Atelier AI Search for “${debouncedQ}”`
                                : `View all results for “${debouncedQ}”`}
                            </span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <p className="text-xs text-ink-secondary">
                            {isNaturalLanguage
                              ? `Press Enter to let our Atelier Stylist curate “${debouncedQ}”.`
                              : `No instant title matches for “${debouncedQ}”.`}
                          </p>
                          <button
                            type="button"
                            onClick={() => navigateSearch(debouncedQ, true)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 py-2 text-[11px] font-semibold text-brand-800 transition-colors hover:bg-brand-100"
                          >
                            <Sparkles className="h-3 w-3 text-peach-600" />
                            <span>Explore with Atelier AI</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentSearches.length > 0 && (
                        <div>
                          <div className="flex items-center justify-between">
                            <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                              <History className="h-3 w-3" />
                              Recent Searches
                            </p>
                            <button
                              type="button"
                              onClick={clearRecentSearches}
                              className="text-[10px] font-medium text-brand-600 hover:underline"
                            >
                              Clear
                            </button>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {recentSearches.map((term) => (
                              <button
                                key={term}
                                type="button"
                                onClick={() => navigateSearch(term)}
                                className="rounded-full border border-brand-200 bg-brand-50/60 px-2.5 py-0.5 text-[11px] text-brand-800 hover:bg-brand-100"
                              >
                                {term}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700">
                          <Sparkles className="h-3 w-3 text-peach-600" />
                          Atelier Quick Prompts
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {AI_EXAMPLE_PROMPTS.slice(0, 3).map((prompt) => (
                            <button
                              key={prompt}
                              type="button"
                              onClick={() => navigateSearch(prompt, true)}
                              className="rounded-full border border-brand-200/80 bg-gradient-to-r from-[#E3F0FA]/70 to-[#FCE4D8]/60 px-2.5 py-1 text-left text-[11px] text-brand-900 transition-colors hover:border-brand-400"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                          Trending Fabrics &amp; Edits
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {trendingTerms.map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => navigateSearch(term)}
                              className="rounded-full border border-line-subtle bg-surface-primary px-3 py-1 text-[11px] font-medium text-ink-primary transition-colors hover:border-peach-400 hover:bg-peach-50"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Utility Action Cluster */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              transition={SNAPPY_SPRING}
              onClick={() => setSearchOpen(true)}
              aria-label="Open Search"
              className="rounded-full p-2 text-ink-primary transition-colors hover:bg-surface-secondary md:hidden"
            >
              <Search className="h-5 w-5" strokeWidth={1.6} />
            </motion.button>

            <Link
              href="/account/wishlist"
              aria-label="Saved Wishlist"
              className="hidden items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:bg-surface-secondary hover:text-brand-700 sm:inline-flex"
            >
              <Heart className="h-4 w-4 text-peach-600" strokeWidth={1.7} />
              <span className="hidden 2xl:inline">Saved</span>
            </Link>

            <Link
              href="/account"
              aria-label="Account & Orders"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:bg-surface-secondary hover:text-brand-700"
            >
              <User className="h-4 w-4 text-brand-700" strokeWidth={1.7} />
              <span className="hidden xl:inline">Account</span>
            </Link>

            <motion.button
              id="av-header-bag"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scaleX: 1.06, scaleY: 0.92 }}
              transition={BOUNCE_SPRING}
              onClick={openDrawer}
              aria-label="Open Shopping Bag"
              className="relative inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50/90 px-3 py-1.5 text-xs font-semibold text-brand-900 shadow-xs transition-colors hover:border-brand-700 hover:bg-brand-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
            >
              <motion.span
                key={`bag-icon-${bagPulseKey}`}
                animate={
                  bagPulseKey > 0
                    ? { scaleX: [1, 1.2, 0.9, 1.06, 1], scaleY: [1, 0.85, 1.12, 0.97, 1] }
                    : undefined
                }
                transition={BOUNCE_SPRING}
                className="inline-flex"
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
              </motion.span>
              <span className="hidden sm:inline">Bag</span>
              {(cart?.itemCount ?? 0) > 0 && (
                <motion.span
                  key={`badge-${cart?.itemCount}-${bagPulseKey}`}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: [0.6, 1.25, 0.95, 1] }}
                  transition={BOUNCE_SPRING}
                  className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-peach-300 px-1.5 text-[10px] font-bold text-brand-900"
                >
                  {cart?.itemCount}
                </motion.span>
              )}
              {(cart?.totalPaise ?? 0) > 0 && (
                <span className="hidden border-l border-current/20 pl-1.5 font-mono text-[11px] xl:inline">
                  {formatINR(cart!.totalPaise)}
                </span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Rich 4-Zone Editorial Mega Menu (Desktop) */}
        <AnimatePresence>
          {activeCategory && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: LUXURY_EASE }}
              className="hidden border-t border-line-subtle bg-[#FDFCFF] shadow-atelier lg:block"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-8 py-8">
                {/* Col 1: Department Spotlight */}
                <div className="col-span-3 flex flex-col justify-between border-r border-line-subtle pr-6">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                      Department
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-ink-primary">
                      {activeCategory.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                      {activeCategory.description ||
                        `Curated architectural silhouettes across ${activeCategory.name.toLowerCase()} essentials and seasonal tailoring.`}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Link
                        href={`/products?category=${activeCategory.slug}&newArrival=true`}
                        onClick={() => setActiveMega(null)}
                        className="rounded-full border border-peach-200 bg-peach-50 px-2.5 py-1 text-[10px] font-semibold text-peach-700 hover:bg-peach-100"
                      >
                        New In
                      </Link>
                      <Link
                        href={`/products?category=${activeCategory.slug}&minRating=4`}
                        onClick={() => setActiveMega(null)}
                        className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[10px] font-semibold text-brand-700 hover:bg-brand-100"
                      >
                        4★+ Rated
                      </Link>
                    </div>
                    <Link
                      href={`/products?category=${activeCategory.slug}`}
                      onClick={() => setActiveMega(null)}
                      className="group/cta inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-brand-900"
                    >
                      Shop All {activeCategory.name}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:translate-x-1" />
                    </Link>
                  </div>
                </div>

                {/* Col 2: Silhouettes & Subcategories + Smart Price/Value Shortcuts */}
                <div className="col-span-3 space-y-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                    Categories &amp; Edits
                  </p>
                  {activeCategory.children && activeCategory.children.length > 0 && (
                    <ul className="space-y-2">
                      {activeCategory.children.map((sub) => (
                        <li key={sub.id}>
                          <Link
                            href={`/products?category=${sub.slug}`}
                            onClick={() => setActiveMega(null)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-primary transition-colors hover:text-peach-600"
                          >
                            <span>{sub.name}</span>
                            <ArrowRight className="h-3 w-3 opacity-45" />
                          </Link>
                          {sub.children && sub.children.length > 0 && (
                            <ul className="mt-1 space-y-1 pl-3">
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
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="border-t border-line-subtle/80 pt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                      Curated Value
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs">
                      <li>
                        <Link
                          href={`/products?category=${activeCategory.slug}&maxPrice=150000`}
                          onClick={() => setActiveMega(null)}
                          className="text-ink-secondary hover:text-brand-700"
                        >
                          Atelier Essentials Under ₹1,500
                        </Link>
                      </li>
                      <li>
                        <Link
                          href={`/products?category=${activeCategory.slug}&minDiscount=25`}
                          onClick={() => setActiveMega(null)}
                          className="text-ink-secondary hover:text-peach-600"
                        >
                          Seasonal Offers · 25%+ Off
                        </Link>
                      </li>
                      <li>
                        <Link
                          href={`/products?category=${activeCategory.slug}&inStock=true`}
                          onClick={() => setActiveMega(null)}
                          className="text-ink-secondary hover:text-brand-700"
                        >
                          Ready to Dispatch Today
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Col 3: Fabric & Fit Discovery Matrix */}
                <div className="col-span-3 space-y-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                      Shop by Fabric
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {CURATED_FABRICS.map((fab) => (
                        <Link
                          key={fab}
                          href={`/products?category=${activeCategory.slug}&fabric=${encodeURIComponent(fab)}`}
                          onClick={() => setActiveMega(null)}
                          className="rounded-full border border-line-default bg-surface-primary px-3 py-1 text-xs font-medium text-ink-primary transition-colors hover:border-brand-500 hover:bg-brand-50"
                        >
                          {fab}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                      Shop by Silhouette Fit
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {CURATED_FITS.map((fit) => (
                        <Link
                          key={fit}
                          href={`/products?category=${activeCategory.slug}&fit=${encodeURIComponent(fit)}`}
                          onClick={() => setActiveMega(null)}
                          className="rounded-full border border-line-default bg-surface-primary px-3 py-1 text-xs font-medium text-ink-primary transition-colors hover:border-peach-400 hover:bg-peach-50"
                        >
                          {fit}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Col 4: Visual Editorial Lookbook Preview */}
                <div className="col-span-3">
                  <Link
                    href={`/products?category=${activeCategory.slug}`}
                    onClick={() => setActiveMega(null)}
                    className="group relative block h-48 overflow-hidden rounded-2xl border border-line-subtle bg-surface-secondary shadow-xs"
                  >
                    <img
                      src={lookbook.image}
                      alt={activeCategory.name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#122030]/85 via-[#1B3146]/25 to-[#122030]/0" />
                    <div className="absolute inset-x-4 bottom-4 text-white">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-peach-300">
                        {lookbook.badge}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-white/90">{lookbook.caption}</p>
                    </div>
                  </Link>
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
              className="overflow-hidden border-t border-line-subtle bg-surface-primary px-4 py-5 lg:hidden"
            >
              <form onSubmit={handleSearchSubmit} className="mb-4 flex items-center gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-brand-200 bg-gradient-to-r from-[#F3F8FD] via-[#FDFCFF] to-[#FFF6F1] px-3.5 py-1.5 focus-within:border-brand-600">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-peach-600" />
                  <input
                    id="header-mobile-search"
                    name="q"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchSource('text');
                    }}
                    placeholder="Ask AI or search..."
                    aria-label="Search catalog with AI"
                    className="min-w-0 flex-1 bg-transparent text-xs text-ink-primary placeholder:text-ink-secondary/75 focus:outline-none"
                  />
                  <span className="shrink-0 rounded-full bg-brand-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-brand-700">
                    AI
                  </span>
                </div>
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-brand-700 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-900"
                >
                  Search
                </button>
              </form>

              <nav className="flex flex-col gap-3">
                {navLinks.map((cat) => (
                  <div key={cat.id} className="border-b border-line-subtle pb-3">
                    <Link
                      href={`/products?category=${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between text-sm font-semibold uppercase tracking-[0.12em] text-ink-primary"
                    >
                      <span>{cat.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-brand-600" />
                    </Link>
                    {cat.children && cat.children.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {cat.children.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/products?category=${sub.slug}`}
                            onClick={() => setMobileOpen(false)}
                            className="rounded-full border border-line-subtle bg-surface-card px-3 py-1 text-xs text-ink-secondary"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/products?newArrival=true"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full bg-peach-100 px-3.5 py-1.5 text-xs font-semibold text-peach-700"
                  >
                    New Arrivals
                  </Link>
                  <Link
                    href="/products?bestSeller=true"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary"
                  >
                    Best Sellers
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary"
                  >
                    Our Craft
                  </Link>
                  <Link
                    href="/size-guide"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary"
                  >
                    Size Guide
                  </Link>
                  <Link
                    href="/account/orders"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-line-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-primary"
                  >
                    Track Orders
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Live Voice Stylist Listening Bar */}
        <AnimatePresence>
          {voiceListening && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-peach-300/80 bg-gradient-to-r from-[#FFF4ED] via-[#FDFCFF] to-[#EBF3FA]"
            >
              <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 px-4 py-2 text-xs text-brand-900">
                <span className="h-2 w-2 animate-ping rounded-full bg-peach-500" />
                <span className="font-medium">
                  Atelier Voice Stylist is listening…
                </span>
                <span className="hidden text-ink-secondary sm:inline">
                  Describe garment, occasion, size, or budget (e.g. &ldquo;linen shirt under ₹3,000&rdquo;)
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Full-Screen / Keyboard Command Search Modal (⌘K + Mobile Search) */}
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
              className="fixed inset-0 bg-[#122030]/45 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={SNAPPY_SPRING}
              className="relative z-10 w-full rounded-b-2xl border-b border-line-subtle av-glass-surface px-6 py-8 shadow-atelier"
            >
              <div className="mx-auto max-w-3xl">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">
                    <Sparkles className="h-3.5 w-3.5 text-peach-600" />
                    VastraVita AI Search
                  </span>
                  <motion.button
                    whileHover={{ rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    transition={SNAPPY_SPRING}
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close Search"
                    className="rounded-lg p-1 text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary"
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </div>

                <form onSubmit={handleSearchSubmit} className="mt-4 flex gap-3">
                  <div className="flex flex-1 items-center gap-2 border-b-2 border-brand-700">
                    <input
                      id="header-modal-search"
                      name="q"
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setSearchSource('text');
                      }}
                      placeholder="Describe outfit, fabric, size, occasion, or budget..."
                      className="min-w-0 flex-1 bg-transparent py-3 font-display text-lg text-ink-primary placeholder:text-ink-muted focus:outline-none sm:text-xl"
                    />
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                        isNaturalLanguage
                          ? 'border-brand-700 bg-brand-700 text-white'
                          : 'border-brand-200 bg-gradient-to-r from-[#E3F0FA] to-[#FCE4D8] text-brand-900'
                      }`}
                    >
                      <Sparkles className={`h-3 w-3 ${isNaturalLanguage ? 'text-peach-300' : 'text-peach-600'}`} />
                      {isNaturalLanguage ? 'AI Active' : 'AI Ready'}
                    </span>
                    {voiceSupported && (
                      <button
                        type="button"
                        onClick={startVoiceSearch}
                        aria-label="Voice Search"
                        title="Voice Search (AI)"
                        className={`rounded-full p-2 transition-colors ${
                          voiceListening
                            ? 'animate-pulse bg-peach-200 text-brand-900'
                            : 'text-ink-muted hover:text-brand-700'
                        }`}
                      >
                        <Mic className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <motion.button
                    whileTap={{ scaleX: 1.03, scaleY: 0.94 }}
                    transition={SNAPPY_SPRING}
                    type="submit"
                    className="rounded-xl bg-brand-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-brand-900"
                  >
                    Search
                  </motion.button>
                </form>

                {debouncedQ.length >= 2 && (
                  <div className="mt-6 space-y-5">
                    {siteShortcuts.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-peach-600">
                          Quick Atelier Navigation
                        </p>
                        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {siteShortcuts.map((item) => (
                            <Link
                              key={item.id}
                              href={item.href}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center justify-between gap-3 rounded-xl border border-brand-200/80 bg-surface-card p-3 transition-colors hover:border-brand-500 hover:shadow-xs"
                            >
                              <div className="min-w-0">
                                <span className="block truncate text-xs font-semibold text-brand-900">
                                  {item.title}
                                </span>
                                <span className="block truncate text-[11px] text-ink-secondary">
                                  {item.subtitle}
                                </span>
                              </div>
                              <ArrowRight className="h-4 w-4 shrink-0 text-brand-700" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                    {suggestions && (
                      <div>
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
                              onClick={() => {
                                recordSearch(debouncedQ);
                                setSearchOpen(false);
                              }}
                              className="flex items-center gap-3 rounded-xl border border-line-subtle bg-surface-card p-2.5 transition-colors hover:border-brand-400 hover:shadow-sm"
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
                              <div className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-ink-primary">
                                  {item.title}
                                </span>
                                {(item.minPricePaise ?? 0) > 0 && (
                                  <span className="mt-0.5 flex items-center gap-2 font-mono text-xs text-ink-secondary">
                                    <strong className="text-brand-800">{formatINR(item.minPricePaise!)}</strong>
                                    {(item.maxDiscountPercent ?? 0) > 0 && (
                                      <span className="rounded bg-peach-200 px-1.5 py-0.5 text-[10px] font-bold text-brand-900">
                                        -{item.maxDiscountPercent}%
                                      </span>
                                    )}
                                  </span>
                                )}
                              </div>
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-ink-secondary">
                          No instant title matches for &ldquo;{debouncedQ}&rdquo;.
                        </p>
                        <button
                          type="button"
                          onClick={() => navigateSearch(debouncedQ, true)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-800 transition-colors hover:bg-brand-100"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-peach-600" />
                          <span>Run Smart AI Search</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                      </div>
                    )}
                  </div>
                )}

                {debouncedQ.length < 2 && (
                  <div className="mt-6 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-2 text-xs text-ink-muted">Popular:</span>
                      {trendingTerms.map((term) => (
                        <motion.button
                          key={term}
                          type="button"
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.95 }}
                          transition={SNAPPY_SPRING}
                          onClick={() => navigateSearch(term)}
                          className="rounded-full border border-line-default bg-surface-card px-3 py-1 text-xs text-ink-secondary transition-colors hover:border-peach-400 hover:text-ink-primary"
                        >
                          {term}
                        </motion.button>
                      ))}
                    </div>

                    <div className="border-t border-line-subtle/70 pt-3">
                      <p className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                        <Sparkles className="h-3 w-3 text-peach-600" />
                        Try Natural-Language AI Search
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {AI_EXAMPLE_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => navigateSearch(prompt, true)}
                            className="rounded-full border border-brand-200/80 bg-brand-50/70 px-3 py-1 text-left text-[11px] text-brand-900 transition-colors hover:border-brand-400 hover:bg-brand-100/80"
                          >
                            &ldquo;{prompt}&rdquo;
                          </button>
                        ))}
                      </div>
                    </div>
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
