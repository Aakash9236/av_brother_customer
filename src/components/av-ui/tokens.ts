/**
 * AV Brothers Enterprise Design System — Canonical Tokens
 * Storefront Palette: Powder Blue · Soft Lavender White · Warm Sunset Peach
 */
export const AV_TOKENS = {
  brand: {
    name: 'AV Brothers',
    monogram: 'AV',
  },
  colors: {
    obsidian: '#122030',
    espresso: '#1B3146',
    ivory: '#F6F3FC',
    alabaster: '#ECE7F6',
    sand: '#E3DCF2',
    champagneGold: '#F4AD8E',
    deepBronze: '#B84E2C',
    powderBlue: '#9DC5E2',
    powderSoft: '#E3EFF9',
    powderSlate: '#25425C',
    lavenderWhite: '#F6F3FC',
    lavenderCard: '#FDFCFF',
    sunsetPeach: '#F4AD8E',
    sunsetCoral: '#D66945',
    inkPrimary: '#172230',
    inkSecondary: '#4B5A6E',
    inkMuted: '#7A879A',
    success: '#25425C',
    warning: '#D66945',
    danger: '#B91C1C',
    info: '#4B799E',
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
