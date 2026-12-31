const PRICE_INTENT_RE =
  /(₹|rs\.?|inr|\bunder\b|\bbelow\b|\bless\s+than\b|\bwithin\b|\bbudget\b|\babove\b|\bover\b|\bbetween\b|\b\d+(?:\.\d+)?\s*k\b|\b\d{3,5}\s*(?:rupees|inr)?\b)/i;

const SIZE_INTENT_RE =
  /(\bin\s+size\s+(?:xs|s|m|l|xl|xxl)\b|\bsize\s*[:=]?\s*(?:xs|s|m|l|xl|xxl)\b|\b(?:xs|xxl)\s+size\b)/i;

const CONVERSATIONAL_PHRASES_RE =
  /\b(find\s+(?:me|a)|looking\s+for|show\s+me|need\s+a?|want\s+a?|recommend|suggest|what\s+should|outfit\s+for|wear\s+(?:to|for|at)|something\s+(?:for|to|in)|for\s+(?:a|an|my|the)|best\s+for)\b/i;

const LIFESTYLE_OCCASION_RE =
  /\b(wedding|reception|diwali|festive|puja|sangeet|office|workwear|interview|airport|travel|vacation|summer|winter|monsoon|breathable|comfortable|lightweight|minimalist|premium|elegant|evening|party|brunch|date|lounge|chill|formal|casual\s+outfit)\b/i;

const MULTI_ATTR_COLORS_RE =
  /\b(black|white|ivory|cream|navy|blue|beige|sand|tan|camel|olive|green|burgundy|maroon|wine|charcoal|grey|gray)\b/i;

const MULTI_ATTR_FABRICS_RE =
  /\b(linen|cotton|supima|silk|merino|wool|fleece|denim|twill|poplin|oxford|chanderi)\b/i;

const MULTI_ATTR_FITS_RE = /\b(slim|relaxed|oversized|tailored|regular|drop-shoulder)\b/i;

const GARMENT_NOUNS_RE =
  /\b(shirt|shirts|tee|tees|t-shirt|tshirt|hoodie|hoodies|sweatshirt|kurti|lahnga|lehenga|jean|jeans|trouser|trousers|chino|chinos|pant|pants|suit|suits|blazer|blazers|dress|dresses|blouse|jacket|outfit|attire|wear)\b/i;

const SORT_INTENT_RE =
  /\b(cheapest|lowest\s+price|most\s+expensive|highest\s+price|top\s+rated|best\s+rated|highest\s+rated|most\s+popular|best\s+selling|biggest\s+discount|on\s+sale)\b/i;

/**
 * Mirrors backend SearchIntentRouter so the UI can show subtle AI indicators
 * immediately while keeping autocomplete zero-LLM.
 */
export function looksLikeNaturalLanguageQuery(raw: string): boolean {
  const q = raw.trim();
  if (!q) return false;

  if (
    PRICE_INTENT_RE.test(q) ||
    SIZE_INTENT_RE.test(q) ||
    SORT_INTENT_RE.test(q) ||
    CONVERSATIONAL_PHRASES_RE.test(q) ||
    LIFESTYLE_OCCASION_RE.test(q)
  ) {
    return true;
  }

  const dims = [
    MULTI_ATTR_COLORS_RE.test(q),
    MULTI_ATTR_FABRICS_RE.test(q),
    MULTI_ATTR_FITS_RE.test(q),
    GARMENT_NOUNS_RE.test(q),
  ].filter(Boolean).length;

  if (dims >= 3) return true;
  return q.split(/\s+/).filter(Boolean).length >= 5;
}

export interface SiteCommandShortcut {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: 'Orders' | 'Care' | 'Wardrobe';
}

const SITE_COMMAND_RULES: (SiteCommandShortcut & { match: RegExp })[] = [
  {
    id: 'track-order',
    title: 'Track & Manage Orders',
    subtitle: 'View live shipment updates & past purchases',
    href: '/account/orders',
    category: 'Orders',
    match: /\b(track|order|orders|shipment|dispatch|package|status)\b/i,
  },
  {
    id: 'size-guide',
    title: 'Atelier Size & Fit Guide',
    subtitle: 'Detailed chest, waist & length measurements',
    href: '/size-guide',
    category: 'Care',
    match: /\b(size\s*guide|size\s*chart|measurement|measurements|sizing|chest\s+size)\b/i,
  },
  {
    id: 'returns',
    title: 'Returns & 7-Day Exchanges',
    subtitle: 'Doorstep pickup & easy size swaps',
    href: '/returns-policy',
    category: 'Care',
    match: /\b(return|returns|exchange|exchanges|refund|replace|swap)\b/i,
  },
  {
    id: 'wishlist',
    title: 'Saved Wardrobe Wishlist',
    subtitle: 'Revisit pieces you saved earlier',
    href: '/account/wishlist',
    category: 'Wardrobe',
    match: /\b(wishlist|saved|favorites|favourites)\b/i,
  },
  {
    id: 'cart',
    title: 'Shopping Bag & Checkout',
    subtitle: 'Review your selected pieces & coupons',
    href: '/cart',
    category: 'Wardrobe',
    match: /\b(cart|bag|checkout|basket)\b/i,
  },
  {
    id: 'concierge',
    title: 'Atelier Concierge & Support',
    subtitle: 'Reach our styling & support desk directly',
    href: '/contact',
    category: 'Care',
    match: /\b(contact|concierge|support|help|phone|email|whatsapp)\b/i,
  },
  {
    id: 'faq',
    title: 'Store FAQs & Care Answers',
    subtitle: 'Delivery times, fabric care & GST invoices',
    href: '/faq',
    category: 'Care',
    match: /\b(faq|faqs|shipping\s+policy|privacy|terms)\b/i,
  },
  {
    id: 'craft',
    title: 'Our Heritage & Craft',
    subtitle: 'Small-batch tailoring story since 2011',
    href: '/about',
    category: 'Wardrobe',
    match: /\b(our\s+craft|our\s+story|heritage|about\s+us)\b/i,
  },
];

export function findSiteCommandShortcuts(rawQuery: string): SiteCommandShortcut[] {
  const clean = rawQuery.trim();
  if (clean.length < 2) return [];
  return SITE_COMMAND_RULES.filter((rule) => rule.match.test(clean))
    .slice(0, 3)
    .map(({ match: _m, ...shortcut }) => shortcut);
}

export function buildCatalogSearchUrl(
  rawQuery: string,
  options?: { source?: 'text' | 'voice'; forceAi?: boolean },
): string {
  const clean = rawQuery.trim();
  if (!clean) return '/products';
  const params = new URLSearchParams();
  params.set('q', clean);

  const isAi =
    Boolean(options?.forceAi) ||
    options?.source === 'voice' ||
    looksLikeNaturalLanguageQuery(clean);

  if (isAi) {
    params.set('mode', 'ai');
  }
  if (options?.source === 'voice') {
    params.set('source', 'voice');
  }
  return `/products?${params.toString()}`;
}

export const AI_EXAMPLE_PROMPTS = [
  'Breathable linen shirt for summer wedding under ₹3,000 in size L',
  'Slim navy trousers under ₹4,500',
  'Festive embroidered kurti under ₹4,500',
  'Cheapest cotton tees in stock',
  'Comfortable outfit for airport travel',
] as const;

