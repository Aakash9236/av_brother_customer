/**
 * VastraVita Enterprise Design System — Canonical Tokens
 * Parent Apparel Legacy Since 2011 · India
 * Palette: Royal Navy (#01265A) · Sky Mist (#E3F0FA) · Powder Blue (#9DC5E2) · Soft Lavender White (#F6F3FC) · Warm Sunset Peach (#F4AD8E)
 */
export const AV_TOKENS = {
  brand: {
    name: 'VastraVita',
    monogram: 'VV',
    parentHeritageSince: 2011,
    originCountry: 'India',
  },
  colors: {
    obsidian: '#011A40',
    espresso: '#01265A',
    royalNavy: '#01265A',
    ivory: '#F6F3FC',
    alabaster: '#ECE7F6',
    sand: '#E3DCF2',
    champagneGold: '#F4AD8E',
    deepBronze: '#B84E2C',
    powderBlue: '#9DC5E2',
    powderSoft: '#E3F0FA',
    powderSlate: '#1C3B64',
    lavenderWhite: '#F6F3FC',
    lavenderCard: '#FDFCFF',
    sunsetPeach: '#F4AD8E',
    sunsetCoral: '#D66945',
    inkPrimary: '#0B2247',
    inkSecondary: '#42556E',
    inkMuted: '#586980',
    success: '#1C3B64',
    warning: '#D66945',
    danger: '#B91C1C',
    info: '#2D5377',
  },
  typography: {
    display: "'Playfair Display', Georgia, serif",
    sans: "'Inter', system-ui, -apple-system, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
  },
  motion: {
    easeOutExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
    durationFast: '150ms',
    durationBase: '280ms',
    durationSlow: '520ms',
  },
} as const;

export const VASTRAVITA_TOKENS = AV_TOKENS;
